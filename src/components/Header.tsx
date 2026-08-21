import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Sparkles, 
  ShieldAlert, 
  Calculator, 
  PieChart, 
  BarChart3, 
  DollarSign, 
  Newspaper, 
  FileText,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCopilot: () => void;
  onOpenDisclaimer: () => void;
  onApplyPersona: (type: 'sde_45' | 'lead_75' | 'mid_25') => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenCopilot,
  onOpenDisclaimer,
  onApplyPersona,
}) => {
  const tabs = [
    { id: 'tax', label: 'Tax Optimizer & Slabs', icon: Calculator },
    { id: 'tax_saving', label: 'Tax Savers (ELSS • PPF • NPS)', icon: ShieldCheck },
    { id: 'capital_gains', label: 'Capital Gains & ITR-2', icon: FileText },
    { id: 'wealth', label: 'Wealth Planner & FIRE', icon: PieChart },
    { id: 'stocks', label: 'Equity Research & Quant', icon: BarChart3 },
    { id: 'forex', label: 'Forex & Rule 115 RSU', icon: DollarSign },
    { id: 'news', label: 'Market Pulse & News', icon: Newspaper },
  ];

  return (
    <header className="bg-white text-slate-900 border-b border-slate-200 sticky top-0 z-40 shadow-xs">
      {/* Top Ticker Bar */}
      <div className="bg-slate-50 border-b border-slate-200/80 px-4 py-1.5 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-4 overflow-x-auto py-0.5 scrollbar-none font-mono text-[11px]">
            <div className="flex items-center space-x-1.5 font-sans font-bold text-slate-700">
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse mr-0.5"></span>
              <span>LIVE NSE/BSE</span>
            </div>
            <div className="bg-white px-2 py-0.5 rounded border border-slate-200 flex items-center space-x-1.5 shadow-2xs">
              <span className="text-slate-400 font-sans">NIFTY 50</span>
              <span className="font-bold text-slate-800">24,852.15</span>
              <span className="text-emerald-600 flex items-center font-semibold"><TrendingUp className="w-3 h-3 mr-0.5" />+0.42%</span>
            </div>
            <div className="bg-white px-2 py-0.5 rounded border border-slate-200 flex items-center space-x-1.5 shadow-2xs">
              <span className="text-slate-400 font-sans">SENSEX</span>
              <span className="font-bold text-slate-800">81,348.60</span>
              <span className="text-emerald-600 flex items-center font-semibold"><TrendingUp className="w-3 h-3 mr-0.5" />+0.38%</span>
            </div>
            <div className="bg-white px-2 py-0.5 rounded border border-slate-200 flex items-center space-x-1.5 shadow-2xs">
              <span className="text-slate-400 font-sans">USD/INR</span>
              <span className="font-bold text-slate-800">87.35</span>
              <span className="text-amber-600 flex items-center font-semibold"><TrendingUp className="w-3 h-3 mr-0.5" />+0.08%</span>
            </div>
            <div className="hidden sm:flex bg-white px-2 py-0.5 rounded border border-slate-200 items-center space-x-1.5 shadow-2xs">
              <span className="text-slate-400 font-sans">10Y G-Sec</span>
              <span className="font-bold text-slate-800">6.84%</span>
              <span className="text-slate-500 font-medium">Stable</span>
            </div>
            <div className="hidden md:flex bg-white px-2 py-0.5 rounded border border-slate-200 items-center space-x-1.5 shadow-2xs">
              <span className="text-slate-400 font-sans">Gold 24K</span>
              <span className="font-bold text-slate-800">₹72,450/10g</span>
              <span className="text-emerald-600 font-semibold">+0.6%</span>
            </div>
          </div>

          <div className="flex items-center space-x-3 text-slate-500">
            <span className="hidden md:inline text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-medium">
              Budget 2024-25 & FY 25-26
            </span>
            <button
              onClick={onOpenDisclaimer}
              className="hover:text-slate-900 transition-colors flex items-center text-[11px] text-slate-600 font-medium underline underline-offset-2 cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5 mr-1 text-amber-600" />
              SEBI Disclaimer
            </button>
          </div>
        </div>
      </div>

      {/* Main Header Bar */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center justify-between w-full md:w-auto">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded bg-indigo-600 flex items-center justify-center shadow-xs text-white">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-slate-900">
                  FIN-ARCH <span className="text-xs font-semibold text-slate-400">INDIA</span>
                </span>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-1.5 py-0.5 rounded font-mono font-medium">
                  HIGH DENSITY
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">
                Executive Tax Optimization & Wealth Terminal
              </p>
            </div>
          </div>

          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={onOpenCopilot}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium flex items-center space-x-1.5 shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>AI Copilot</span>
            </button>
          </div>
        </div>

        {/* Quick Tech Profiles & AI Button */}
        <div className="flex items-center flex-wrap gap-2 w-full md:w-auto justify-end">
          <div className="hidden lg:flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <span className="text-slate-400 px-2 font-bold uppercase text-[10px] tracking-wider">Presets:</span>
            <button
              onClick={() => onApplyPersona('sde_45')}
              className="px-2 py-1 rounded bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium transition-colors shadow-2xs cursor-pointer"
            >
              SDE-2 (₹45L + RSU)
            </button>
            <button
              onClick={() => onApplyPersona('lead_75')}
              className="px-2 py-1 rounded bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium transition-colors shadow-2xs cursor-pointer"
            >
              Tech Lead (₹75L)
            </button>
            <button
              onClick={() => onApplyPersona('mid_25')}
              className="px-2 py-1 rounded bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium transition-colors shadow-2xs cursor-pointer"
            >
              Mid-Career (₹25L)
            </button>
          </div>

          <button
            onClick={onOpenCopilot}
            className="hidden md:flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>AI Tax & Wealth Copilot</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 border-t border-slate-200">
        <nav className="flex space-x-1 overflow-x-auto py-1.5 scrollbar-none">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-bold border border-indigo-200 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

