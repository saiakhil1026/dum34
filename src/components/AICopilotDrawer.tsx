import React, { useState, useRef, useEffect } from 'react';
import { 
  X, 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  HelpCircle, 
  FileText, 
  RotateCcw, 
  Layers,
  ArrowRight
} from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface AICopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
  userContext?: {
    salary?: number;
    recommendedRegime?: string;
    hasRSUs?: boolean;
  };
}

export const AICopilotDrawer: React.FC<AICopilotDrawerProps> = ({
  isOpen,
  onClose,
  initialQuery,
  userContext,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: `Namaste! I am your **FinCraft India AI Tax & Wealth Copilot**, powered by Gemini.

I can guide you through:
1. **ITR-2 Filing & Schedule FA** for US tech RSUs (Google, Microsoft, Meta, Amazon).
2. **Dual-Regime Tax Optimization** (Section 115BAC New vs Old Regime with HRA & NPS).
3. **Budget 2024 Capital Gains** (12.5% LTCG, 20% STCG, and property grandfathering).
4. **Advance Tax (234B/234C)** and 20% TCS reclamation on foreign remittances.

How can I assist you with your Indian taxes and wealth planning today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'How do I report Google RSUs in Schedule FA of ITR-2?',
    'Is New Tax Regime better for a ₹45L CTC salary?',
    'How does the ₹1.25L LTCG tax-free exemption work?',
    'How do I reclaim 20% TCS on US stock remittances?',
    'What is the tax rate on debt mutual funds under Section 50AA?',
  ];

  useEffect(() => {
    if (initialQuery && initialQuery.trim() !== '') {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg: Message = {
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          context: {
            userIncome: userContext?.salary || 4500000,
            regime: userContext?.recommendedRegime || 'New Regime',
            hasForeignAssets: userContext?.hasRSUs || true,
          },
        }),
      });

      const data = await response.json();
      const aiReply: Message = {
        role: 'assistant',
        content: data.reply || 'Apologies, I could not generate a response at this moment. Please check your network or try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, aiReply]);
    } catch (err) {
      console.error('Error calling Copilot API:', err);
      const errorMsg: Message = {
        role: 'assistant',
        content: 'I encountered an error connecting to the AI financial server. Please ensure the backend is active and retry.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-lg bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col justify-between animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="p-3 border-b border-slate-200 bg-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-7 h-7 rounded bg-indigo-600 flex items-center justify-center text-white">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-xs flex items-center">
                FinCraft AI Copilot
                <span className="ml-2 text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1.5 py-0.2 rounded font-mono">
                  Gemini 2.5
                </span>
              </h3>
              <p className="text-[11px] text-slate-500">Indian Taxation, ITR-2, Schedule FA & Wealth</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Chat Messages List */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex items-start space-x-2 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <div className="w-5 h-5 rounded bg-indigo-600 flex items-center justify-center text-white flex-shrink-0 mt-0.5">
                  <Bot className="w-3 h-3" />
                </div>
              )}

              <div
                className={`max-w-[85%] p-3 rounded-lg ${
                  msg.role === 'user'
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none leading-relaxed'
                }`}
              >
                <div className="whitespace-pre-wrap font-sans">{msg.content}</div>
                <div
                  className={`text-[9px] mt-1 ${
                    msg.role === 'user' ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </div>
              </div>

              {msg.role === 'user' && (
                <div className="w-5 h-5 rounded bg-slate-800 flex items-center justify-center text-white flex-shrink-0 mt-0.5">
                  <User className="w-3 h-3" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center space-x-2 text-indigo-700 bg-indigo-50 p-2.5 rounded-lg border border-indigo-200 w-fit">
              <Sparkles className="w-3.5 h-3.5 animate-spin text-amber-500" />
              <span className="text-xs">Analyzing Income Tax Act & Gemini synthesis...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts Carousel */}
        <div className="p-2 bg-slate-50 border-t border-slate-200">
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-0.5 scrollbar-none">
            {quickPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(prompt)}
                className="whitespace-nowrap text-[11px] bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 px-2 py-0.5 rounded transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Box */}
        <div className="p-2.5 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center space-x-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about ITR-2, Schedule FA, Budget 2024 capital gains, NPS..."
              className="flex-1 bg-slate-50 border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-indigo-600 focus:bg-white transition-colors"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white p-2 rounded transition-colors cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
          <div className="text-[10px] text-center text-slate-400 mt-1.5">
            AI generated advisory for educational & tax calculation purposes. Always verify with your CA.
          </div>
        </div>

      </div>
    </div>
  );
};
