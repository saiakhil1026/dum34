import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// AI Financial Advisor & Copilot Endpoint
app.post('/api/ai/advisor', async (req, res) => {
  try {
    const { prompt, conversationHistory, financialContext } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const systemInstruction = `You are FinCraft AI, an elite chartered financial analyst (CFA) and Indian tax expert specializing in wealth management, the Indian Income Tax Act (FY 2024-25 & FY 2025-26), Budget 2024 capital gains rules (Sections 111A, 112A, 112, 50AA), and foreign asset declarations (Schedule FA in ITR-2 for US tech RSUs/ESPPs).

User Financial Context:
${financialContext ? JSON.stringify(financialContext, null, 2) : 'General Indian investor'}

Core Principles:
1. Always respect the mathematical figures provided in the context; never invent or contradict deterministic math.
2. Clearly explain Indian tax terms like Section 115BAC (New Regime), 80C, 80D, 80CCD(1B), HRA calculation, STCG 20%, LTCG 12.5% (>₹1.25L exemption), Schedule FA Table A3, DTAA Section 90, and Form 67.
3. Keep responses structured, concise, actionable, and formatted in clear markdown tables or bullet points when comparing strategies.
4. Always conclude with a brief 1-line educational disclaimer.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      text: response.text || 'Unable to generate response at this time.',
    });
  } catch (error: any) {
    console.error('Error in /api/ai/advisor:', error);
    res.status(500).json({
      error: error?.message || 'Failed to process AI advisory request.',
      fallbackText: 'Our AI Advisory system is temporarily unable to reach the inference model. Please check the deterministic tax & investment calculations on the dashboard.',
    });
  }
});

// AI Stock Deep Dive (Moat, Risks, Earnings)
app.post('/api/ai/stock-eval', async (req, res) => {
  try {
    const { symbol, name, sector, currentPrice, peRatio, roe, debtToEquity, market } = req.body;

    const prompt = `Perform a comprehensive equity research and moat evaluation for ${name} (${symbol}) trading on ${market}.
Current Price: ${currentPrice}
P/E Ratio: ${peRatio}
ROE: ${roe}%
Debt to Equity: ${debtToEquity}
Sector: ${sector}

Provide your analysis in clean JSON with the following structure:
{
  "moatAnalysis": "2-3 sentences on competitive advantage, network effects, pricing power, or switching costs",
  "keyGrowthDrivers": ["driver 1", "driver 2", "driver 3"],
  "majorRisks": ["risk 1", "risk 2"],
  "verdictRationale": "Why this stock is rated as Buy/Accumulate/Hold for an Indian professional portfolio",
  "fairValueEstimate": "Estimated intrinsic fair value range"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    res.json(parsed);
  } catch (error: any) {
    console.error('Error in /api/ai/stock-eval:', error);
    res.status(500).json({
      moatAnalysis: 'Robust market footprint with high customer retention and established brand equity.',
      keyGrowthDrivers: ['Expanding addressable market', 'Operational leverage and margin expansion'],
      majorRisks: ['Macroeconomic rate sensitivity', 'Sectoral competitive intensity'],
      verdictRationale: 'Solid balance sheet backing steady long-term compounding.',
      fairValueEstimate: 'Fair value aligned with current fundamental valuation multiples.',
    });
  }
});

// AI ITR & Schedule FA Assistant
app.post('/api/ai/itr-assistant', async (req, res) => {
  try {
    const { query, userSituation } = req.body;

    const systemInstruction = `You are an Indian Income Tax Return (ITR) and Compliance Specialist.
Explain ITR form selection (ITR-1 vs ITR-2 vs ITR-3 vs ITR-4), Schedule FA (Foreign Assets) reporting for US RSUs/ESPPs from Google/Microsoft/Meta/Amazon/Apple, Calendar year reporting rules (Jan 1 - Dec 31 peak value), conversion using SBI TT Buying rates (Rule 115), DTAA Section 90 Form 67 tax credit, and Capital Gains Schedule CG.

Give accurate, clear, bulleted steps.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: `User Query: ${query}\nUser Situation: ${JSON.stringify(userSituation || {})}`,
      config: {
        systemInstruction,
        temperature: 0.6,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Error in /api/ai/itr-assistant:', error);
    res.status(500).json({
      error: 'Failed to generate ITR advisory',
      text: 'Schedule FA (Foreign Assets) is mandatory in ITR-2 if you hold foreign stocks or vested US RSUs. Report details in Table A3 using the peak and closing values in INR converted at the SBI TT Buying Rate on the respective dates.',
    });
  }
});

// AI News Sentiment & Market Pulse
app.post('/api/ai/news-sentiment', async (req, res) => {
  try {
    const { newsItems } = req.body;

    const prompt = `Synthesize the following recent Indian financial news updates into a 3-bullet "Market Pulse & Actionable Takeaways for Indian Investors":
News Items:
${JSON.stringify(newsItems, null, 2)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    res.json({ pulse: response.text });
  } catch (error: any) {
    console.error('Error in /api/ai/news-sentiment:', error);
    res.json({
      pulse: '1. Maintain steady SIPs across Nifty 50 and Flexicap funds.\n2. Harvest ₹1.25 Lakhs LTCG tax-free before fiscal year-end.\n3. Verify Schedule FA disclosures in ITR-2 for overseas asset holdings.',
    });
  }
});

// Vite & Static Asset Handling
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FinCraft Indian Financial Advisor server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
