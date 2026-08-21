import React, { useState } from 'react';
import { StockEvaluationData } from '../types';
import { INITIAL_STOCKS } from '../utils/financialData';
import { formatINR, formatLakhsCr } from '../utils/taxEngine';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Sparkles, 
  Search, 
  ShieldCheck, 
  AlertTriangle, 
  Target, 
  Zap, 
  Filter, 
  RefreshCw,
  Award
} from 'lucide-react';

interface StockEvaluatorTabProps {
  onAskCopilot: (query: string) => void;
}

export const StockEvaluatorTab: React.FC<StockEvaluatorTabProps> = ({ onAskCopilot }) => {
  const [stocks, setStocks] = useState<StockEvaluationData[]>(INITIAL_STOCKS);
  const [selectedStock, setSelectedStock] = useState<StockEvaluationData>(INITIAL_STOCKS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMarket, setFilterMarket] = useState<'ALL' | 'NSE' | 'NASDAQ'>('ALL');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const filteredStocks = stocks.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.sector.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMarket = filterMarket === 'ALL' || s.market === filterMarket;
    return matchesSearch && matchesMarket;
  });

  const handleRunAiEvaluation = async (stock: StockEvaluationData) => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/ai/stock-eval', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbol: stock.symbol,
          name: stock.name,
          sector: stock.sector,
          currentPrice: stock.currentPrice,
          peRatio: stock.peRatio,
          roe: stock.roe,
          debtToEquity: stock.debtToEquity,
          market: stock.market,
        }),
      });
      const data = await res.json();
      if (data) {
        const updated = {
          ...stock,
          aiMoatSummary: data.moatAnalysis || stock.aiMoatSummary,
          aiRisks: data.majorRisks || stock.aiRisks,
          aiGrowthDrivers: data.keyGrowthDrivers || stock.aiGrowthDrivers,
        };
        setSelectedStock(updated);
        setStocks(prev => prev.map(s => s.symbol === stock.symbol ? updated : s));
      }
    } catch (e) {
      console.error('Failed to run AI stock eval', e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const getVerdictBadge = (verdict: string) => {
    switch (verdict) {
      case 'Strong Buy':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Accumulate':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Hold':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-rose-50 text-rose-700 border-rose-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Header & Search Filters */}
      <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center space-x-2.5 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
            <input
              type="text"
              placeholder="Search ticker (e.g. RELIANCE, GOOGL)..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded pl-8 pr-2.5 py-1 text-xs text-slate-800 placeholder-slate-400 focus:outline-hidden focus:border-indigo-600"
            />
          </div>

          <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded border border-slate-200 text-xs">
            <button
              onClick={() => setFilterMarket('ALL')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                filterMarket === 'ALL' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Assets
            </button>
            <button
              onClick={() => setFilterMarket('NSE')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                filterMarket === 'NSE' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              NSE/BSE Equities
            </button>
            <button
              onClick={() => setFilterMarket('NASDAQ')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                filterMarket === 'NASDAQ' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              US Tech (RSUs)
            </button>
          </div>
        </div>

        <button
          onClick={() => handleRunAiEvaluation(selectedStock)}
          disabled={isAiLoading}
          className="w-full md:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
        >
          <Sparkles className={`w-3.5 h-3.5 text-amber-300 ${isAiLoading ? 'animate-spin' : ''}`} />
          <span>{isAiLoading ? 'Synthesizing Moat...' : `Run AI Moat Analysis on ${selectedStock.symbol}`}</span>
        </button>
      </div>

      {/* Main Grid: Stock List + Deep Dive Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left: Stock Tickers List (5 Cols) */}
        <div className="lg:col-span-5 space-y-2 max-h-[700px] overflow-y-auto pr-1">
          {filteredStocks.map(stock => {
            const isSelected = selectedStock.symbol === stock.symbol;
            return (
              <div
                key={stock.symbol}
                onClick={() => setSelectedStock(stock)}
                className={`p-3 rounded-lg border transition-all cursor-pointer shadow-2xs ${
                  isSelected
                    ? 'bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-200'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="font-bold text-slate-900 text-xs">{stock.symbol}</span>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded border border-slate-200 font-mono">
                        {stock.market}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 truncate max-w-[200px]">{stock.name}</div>
                  </div>

                  <div className="text-right">
                    <div className="font-bold text-slate-900 text-xs">
                      {stock.currency === 'USD' ? `$${stock.currentPrice.toFixed(2)}` : formatINR(stock.currentPrice)}
                    </div>
                    <div className={`text-xs flex items-center justify-end font-medium ${
                      stock.change24hPercent >= 0 ? 'text-emerald-700' : 'text-rose-600'
                    }`}>
                      {stock.change24hPercent >= 0 ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                      {stock.change24hPercent >= 0 ? '+' : ''}{stock.change24hPercent}%
                    </div>
                  </div>
                </div>

                <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <div className="flex items-center space-x-2 text-slate-500">
                    <span>P/E: <strong className="text-slate-800">{stock.peRatio}</strong></span>
                    <span>ROE: <strong className="text-slate-800">{stock.roe}%</strong></span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-500 font-mono text-[10px]">Score: <strong className="text-amber-700">{stock.compositeScore}/100</strong></span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] border font-medium ${getVerdictBadge(stock.verdict)}`}>
                      {stock.verdict}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected Stock Deep-Dive Analytics (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Header Card */}
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2.5 border-b border-slate-200">
              <div>
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-bold text-slate-900">{selectedStock.name}</h2>
                  <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-1.5 py-0.5 rounded font-mono font-bold">
                    {selectedStock.symbol} ({selectedStock.market})
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{selectedStock.sector}</div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-xl font-bold text-slate-900">
                    {selectedStock.currency === 'USD' ? `$${selectedStock.currentPrice.toFixed(2)}` : formatINR(selectedStock.currentPrice)}
                  </div>
                  <div className="text-xs text-slate-500">
                    52W Range: <span className="text-slate-700 font-mono">{selectedStock.low52W} - {selectedStock.high52W}</span>
                  </div>
                </div>

                <div className={`px-2.5 py-1 rounded border text-xs font-bold ${getVerdictBadge(selectedStock.verdict)}`}>
                  {selectedStock.verdict}
                </div>
              </div>
            </div>

            {/* 4-Pillar Quantitative Composite Score */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center space-x-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-600" />
                  <span className="text-xs font-bold text-slate-800">Quantitative Composite Score</span>
                </div>
                <span className="text-xs font-bold text-amber-700 font-mono">{selectedStock.compositeScore} / 100</span>
              </div>

              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="bg-slate-50 p-1.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Valuation</span>
                  <span className="font-bold text-slate-800">{selectedStock.scoreBreakdown.valuation} / 25</span>
                </div>
                <div className="bg-slate-50 p-1.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Quality / ROE</span>
                  <span className="font-bold text-slate-800">{selectedStock.scoreBreakdown.financialQuality} / 25</span>
                </div>
                <div className="bg-slate-50 p-1.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Growth</span>
                  <span className="font-bold text-slate-800">{selectedStock.scoreBreakdown.growth} / 25</span>
                </div>
                <div className="bg-slate-50 p-1.5 rounded border border-slate-200">
                  <span className="text-[10px] text-slate-500 block">Momentum</span>
                  <span className="font-bold text-slate-800">{selectedStock.scoreBreakdown.momentum} / 25</span>
                </div>
              </div>
            </div>

            {/* Key Fundamental Ratios Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-500">P/E vs Industry</span>
                <div className="text-xs font-bold text-slate-900 mt-0.5">{selectedStock.peRatio} <span className="text-[10px] font-normal text-slate-500">({selectedStock.industryPE})</span></div>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-500">Return on Equity (ROE)</span>
                <div className="text-xs font-bold text-emerald-700 mt-0.5">{selectedStock.roe}%</div>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-500">Debt to Equity (D/E)</span>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{selectedStock.debtToEquity}</div>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-500">Free Cash Flow Yield</span>
                <div className="text-xs font-bold text-emerald-700 mt-0.5">{selectedStock.freeCashFlowYield}%</div>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-500">Promoter / Pledged</span>
                <div className="text-xs font-bold text-slate-900 mt-0.5">{selectedStock.promoterHoldingPercent}% <span className="text-[10px] text-rose-600 font-normal">({selectedStock.promoterPledgedPercent}% Plg)</span></div>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-500">Institutional FII/DII</span>
                <div className="text-xs font-bold text-slate-900 mt-0.5">{selectedStock.fiiHoldingPercent}% / {selectedStock.diiHoldingPercent}%</div>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-500">RSI (14) Indicator</span>
                <div className="text-xs font-bold text-slate-800 mt-0.5">{selectedStock.rsi14} <span className="text-[10px] font-normal text-slate-500">({selectedStock.rsi14 > 70 ? 'Overbought' : selectedStock.rsi14 < 30 ? 'Oversold' : 'Neutral'})</span></div>
              </div>

              <div className="bg-slate-50 p-2 rounded border border-slate-200">
                <span className="text-[10px] text-slate-500">50 / 200 SMA</span>
                <div className="text-xs font-bold text-slate-900 mt-0.5">{selectedStock.sma50} / {selectedStock.sma200}</div>
              </div>
            </div>
          </div>

          {/* AI Moat & Risk Synthesis Box */}
          <div className="bg-white p-4 rounded-lg border border-indigo-200 shadow-2xs space-y-2.5">
            <div className="flex items-center space-x-2 text-indigo-700">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <h3 className="font-semibold text-slate-900 text-xs">AI Moat, Growth Drivers & Risk Analysis</h3>
            </div>

            {selectedStock.aiMoatSummary && (
              <div className="p-2.5 bg-indigo-50/60 rounded-lg border border-indigo-100 text-xs text-slate-700 leading-relaxed">
                <strong className="text-indigo-900 block mb-0.5">Economic Moat Analysis:</strong>
                {selectedStock.aiMoatSummary}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {selectedStock.aiGrowthDrivers && (
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="font-semibold text-emerald-800 block mb-1">Key Growth Catalysts:</span>
                  <ul className="space-y-0.5 list-disc list-inside text-slate-600 text-[11px]">
                    {selectedStock.aiGrowthDrivers.map((d, i) => <li key={i}>{d}</li>)}
                  </ul>
                </div>
              )}

              {selectedStock.aiRisks && (
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="font-semibold text-rose-700 block mb-1">Key Downside Risks:</span>
                  <ul className="space-y-0.5 list-disc list-inside text-slate-600 text-[11px]">
                    {selectedStock.aiRisks.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-1">
              <button
                onClick={() => onAskCopilot(`Provide a detailed investment thesis and valuation breakdown for ${selectedStock.name} (${selectedStock.symbol}) on ${selectedStock.market} considering current P/E of ${selectedStock.peRatio} and ROE of ${selectedStock.roe}%.`)}
                className="w-full py-1.5 px-3 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-medium flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
              >
                <span>Ask Copilot for Deep Valuation Model on {selectedStock.symbol}</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
