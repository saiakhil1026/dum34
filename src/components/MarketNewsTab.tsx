import React, { useState } from 'react';
import { MarketNewsItem } from '../types';
import { INITIAL_NEWS } from '../utils/financialData';
import { 
  Newspaper, 
  TrendingUp, 
  TrendingDown, 
  Sparkles, 
  Filter, 
  Clock, 
  ExternalLink, 
  Tag, 
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface MarketNewsTabProps {
  onAskCopilot: (query: string) => void;
}

export const MarketNewsTab: React.FC<MarketNewsTabProps> = ({ onAskCopilot }) => {
  const [news, setNews] = useState<MarketNewsItem[]>(INITIAL_NEWS);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSentiment, setSelectedSentiment] = useState<string>('ALL');
  const [aiPulseSummary, setAiPulseSummary] = useState<string | null>(null);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  const filteredNews = news.filter(item => {
    const matchesCategory = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSentiment = selectedSentiment === 'ALL' || item.sentiment === selectedSentiment;
    return matchesCategory && matchesSentiment;
  });

  const handleSynthesizeMarketPulse = async () => {
    setIsSynthesizing(true);
    try {
      const res = await fetch('/api/ai/market-pulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categories: ['Indian Equities', 'Tax Policy Budget 2024', 'Forex & USD/INR', 'RBI Interest Rates'],
          newsTitles: news.map(n => n.title),
        }),
      });
      const data = await res.json();
      if (data.pulseSummary) {
        setAiPulseSummary(data.pulseSummary);
      }
    } catch (e) {
      console.error('Failed to synthesize market pulse', e);
    } finally {
      setIsSynthesizing(false);
    }
  };

  const getSentimentBadge = (sentiment: string) => {
    switch (sentiment) {
      case 'BULLISH':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'BEARISH':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header & AI Pulse Trigger */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs uppercase tracking-wider font-bold text-amber-700">FinCraft Live Intelligence</span>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-mono">
              CBDT, RBI & Dalal Street Feed
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-0.5">
            Market News, Tax Notifications & Macroeconomic Pulse
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Real-time regulatory circulars, Budget 2024 amendments, corporate earnings, and interest rate guidance curated for Indian professionals.
          </p>
        </div>

        <button
          onClick={handleSynthesizeMarketPulse}
          disabled={isSynthesizing}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded text-xs font-medium flex items-center space-x-1.5 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
        >
          <Sparkles className={`w-3.5 h-3.5 text-amber-300 ${isSynthesizing ? 'animate-spin' : ''}`} />
          <span>{isSynthesizing ? 'Synthesizing...' : 'Synthesize AI Market Pulse'}</span>
        </button>
      </div>

      {/* AI Pulse Card if generated */}
      {aiPulseSummary && (
        <div className="bg-indigo-50/70 p-3.5 rounded-lg border border-indigo-200 shadow-2xs space-y-1.5">
          <div className="flex items-center space-x-2 text-indigo-800">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <h3 className="font-semibold text-slate-900 text-xs">Gemini Macroeconomic Summary & Strategy</h3>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            {aiPulseSummary}
          </p>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-white p-2 rounded-lg border border-slate-200 shadow-2xs text-xs">
        <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none">
          {['ALL', 'Tax & Policy', 'Equities', 'US Tech & RSUs', 'Forex & Economy', 'Debt & Rates'].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white font-semibold shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-1.5">
          <span className="text-slate-500 text-[11px]">Sentiment:</span>
          {['ALL', 'BULLISH', 'BEARISH', 'NEUTRAL'].map(sent => (
            <button
              key={sent}
              onClick={() => setSelectedSentiment(sent)}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                selectedSentiment === sent
                  ? 'bg-slate-800 text-white font-semibold'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              {sent}
            </button>
          ))}
        </div>
      </div>

      {/* News Feed Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filteredNews.map(item => (
          <div
            key={item.id}
            className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-slate-100 text-indigo-700 border border-slate-200 px-1.5 py-0.5 rounded font-medium">
                  {item.category}
                </span>

                <div className="flex items-center space-x-2">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${getSentimentBadge(item.sentiment)}`}>
                    {item.sentiment}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {item.timestamp}
                  </span>
                </div>
              </div>

              <h3 className="font-bold text-slate-900 text-xs leading-snug">
                {item.title}
              </h3>

              <p className="text-xs text-slate-600 leading-relaxed">
                {item.summary}
              </p>
            </div>

            <div className="space-y-2.5 pt-2.5 border-t border-slate-100">
              <div className="p-2 rounded bg-amber-50/70 border border-amber-200 text-[11px]">
                <strong className="text-amber-900 block mb-0.5">Impact for Taxpayers / Investors:</strong>
                <span className="text-slate-700">{item.impact}</span>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <span className="text-[11px] text-slate-400">Source: {item.source}</span>
                <button
                  onClick={() => onAskCopilot(`Explain the full implications of this news for Indian taxpayers: "${item.title}". Detail any changes in tax liability, exemptions, or investment strategies.`)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center space-x-1"
                >
                  <Sparkles className="w-3 h-3 text-amber-500" />
                  <span>Analyze with Copilot</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
