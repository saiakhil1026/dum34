import React, { useState } from 'react';
import { 
  INDIAN_TAX_SAVING_INSTRUMENTS, 
  optimizeTaxSavingInvestments 
} from '../utils/indianTaxSavingEngine';
import { 
  SalaryBreakdown, 
  TaxDeductions, 
  WealthProfile, 
  TaxSavingInstrument 
} from '../types';
import { 
  ShieldCheck, 
  TrendingUp, 
  Lock, 
  Clock, 
  Award, 
  Sparkles, 
  PieChart, 
  CheckCircle2, 
  AlertCircle, 
  ArrowUpRight, 
  HelpCircle, 
  Zap, 
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';

interface TaxSavingAdvisoryTabProps {
  salary: SalaryBreakdown;
  deductions: TaxDeductions;
  onAskCopilot: (query: string) => void;
}

export const TaxSavingAdvisoryTab: React.FC<TaxSavingAdvisoryTabProps> = ({
  salary,
  deductions,
  onAskCopilot,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | 'ELSS' | 'PPF' | 'NPS' | 'OTHERS'>('ALL');
  const [annualInvestmentBudget, setAnnualInvestmentBudget] = useState<number>(250000);
  const [investorAge, setInvestorAge] = useState<number>(30);
  const [riskTolerance, setRiskTolerance] = useState<'Conservative' | 'Moderate' | 'Aggressive'>('Moderate');
  const [activeTabSubView, setActiveTabSubView] = useState<'optimizer' | 'comparison' | 'instruments' | 'simulator'>('optimizer');

  const defaultProfile: WealthProfile = {
    monthlyGrossIncome: Math.round(salary.ctcAnnual / 12),
    monthlyFixedLivingExpenses: Math.round((salary.ctcAnnual * 0.3) / 12),
    existingLiquidEmergencyFund: 600000,
    targetRetirementAge: 55,
    currentAge: investorAge,
    existingNetWorth: 3500000,
    riskTolerance,
    hasUSRSUs: true,
    monthlyRSUVestingINR: 100000,
    dependentsCount: 2,
    existingEPF_PPF: 800000,
    existingDirectEquity: 1800000,
    existingGold: 400000,
    existingRealEstate: 0,
    annualInflationPercent: 6.5,
    expectedPortfolioReturnPercent: 12.0,
  };

  const optimizedStrategy = optimizeTaxSavingInvestments(
    defaultProfile,
    salary,
    deductions,
    annualInvestmentBudget
  );

  const filteredInstruments = INDIAN_TAX_SAVING_INSTRUMENTS.filter((inst) => {
    if (selectedCategory === 'ALL') return true;
    if (selectedCategory === 'ELSS') return inst.category === 'ELSS';
    if (selectedCategory === 'PPF') return inst.category === 'PPF';
    if (selectedCategory === 'NPS') return inst.category === 'NPS_Self' || inst.category === 'NPS_Employer';
    return inst.category === 'SSY' || inst.category === 'SCSS' || inst.category === 'Health_80D' || inst.category === 'HomeLoan_24b';
  });

  return (
    <div className="space-y-4">
      {/* Top Banner & Quick Controls */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-indigo-50 text-indigo-700 text-[11px] font-semibold px-2 py-0.5 rounded border border-indigo-200 uppercase tracking-wider">
                Section 80C & 80CCD Advisory Engine
              </span>
              <span className="bg-emerald-50 text-emerald-700 text-[11px] font-mono px-2 py-0.5 rounded border border-emerald-200">
                FY 2024-25 / FY 2025-26
              </span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 mt-1">
              Indian Tax-Saving Investment Advisory (ELSS • PPF • NPS)
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Maximize post-tax wealth generation with mathematically optimized allocations across Equity Linked Savings Schemes (ELSS), Public Provident Fund (PPF), and National Pension System (NPS).
            </p>
          </div>

          {/* Sub-view Navigation Pills */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 self-start lg:self-auto overflow-x-auto">
            <button
              onClick={() => setActiveTabSubView('optimizer')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                activeTabSubView === 'optimizer'
                  ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tax Optimizer
            </button>
            <button
              onClick={() => setActiveTabSubView('comparison')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                activeTabSubView === 'comparison'
                  ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ELSS vs PPF vs NPS Matrix
            </button>
            <button
              onClick={() => setActiveTabSubView('instruments')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                activeTabSubView === 'instruments'
                  ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Instrument Explorer ({INDIAN_TAX_SAVING_INSTRUMENTS.length})
            </button>
            <button
              onClick={() => setActiveTabSubView('simulator')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer whitespace-nowrap ${
                activeTabSubView === 'simulator'
                  ? 'bg-white text-indigo-700 shadow-xs font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              15-Yr Compounding Simulator
            </button>
          </div>
        </div>
      </div>

      {/* Subview 1: Tax Optimizer & Rupee Allocator */}
      {activeTabSubView === 'optimizer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Column: Interactive Parameters */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-4 space-y-4 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
                <SlidersIcon className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                Personalized Tax Investment Parameters
              </h2>
              <span className="text-[11px] text-slate-400 font-mono">Real-time Model</span>
            </div>

            {/* Annual Investment Budget Slider */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-600 font-medium">Available Annual Tax-Saving Budget:</span>
                <span className="font-bold text-indigo-700 font-mono text-sm">
                  ₹{annualInvestmentBudget.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min={50000}
                max={450000}
                step={10000}
                value={annualInvestmentBudget}
                onChange={(e) => setAnnualInvestmentBudget(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>₹50,000 (Basic 80CCD)</span>
                <span>₹2,00,000 (80C + 80CCD-1B)</span>
                <span>₹4,50,000 (Full 80C + NPS)</span>
              </div>
            </div>

            {/* Investor Age */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-600 font-medium">Investor Age:</span>
                <span className="font-bold text-slate-800 font-mono">{investorAge} Years</span>
              </div>
              <input
                type="range"
                min={21}
                max={60}
                step={1}
                value={investorAge}
                onChange={(e) => setInvestorAge(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Risk Tolerance */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Risk Appetite & Investment Horizon:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Conservative', 'Moderate', 'Aggressive'] as const).map((risk) => (
                  <button
                    key={risk}
                    type="button"
                    onClick={() => setRiskTolerance(risk)}
                    className={`py-1.5 text-xs rounded font-medium border text-center transition-all cursor-pointer ${
                      riskTolerance === risk
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {risk}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                {riskTolerance === 'Aggressive' && 'Prioritizes high ELSS equity allocation (13.5% CAGR) for long-term wealth compounding.'}
                {riskTolerance === 'Moderate' && 'Balanced split between ELSS growth and PPF guaranteed sovereign capital protection.'}
                {riskTolerance === 'Conservative' && 'Maximizes PPF (7.1% EEE tax-free) and fixed debt with minimal equity market volatility.'}
              </p>
            </div>

            {/* Salary Context Info */}
            <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Annual CTC:</span>
                <span className="font-mono font-medium text-slate-900">₹{salary.ctcAnnual.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Basic Salary (Annual):</span>
                <span className="font-mono font-medium text-slate-900">₹{salary.basicSalary.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Mandatory Employee EPF:</span>
                <span className="font-mono font-medium text-slate-900">₹{salary.employeePF.toLocaleString('en-IN')} / yr</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Max Corporate NPS 80CCD(2) [14% Basic]:</span>
                <span className="font-mono font-medium text-emerald-700">₹{Math.round(salary.basicSalary * 0.14).toLocaleString('en-IN')} / yr</span>
              </div>
            </div>

            {/* Ask Copilot Button */}
            <button
              onClick={() => onAskCopilot(`How should I optimize my tax-saving investments between ELSS, PPF, and NPS for a salary of ₹${(salary.ctcAnnual/100000).toFixed(0)} Lakhs and ${riskTolerance} risk profile?`)}
              className="w-full flex items-center justify-center space-x-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-medium py-2 rounded text-xs transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Ask AI Copilot to Analyze My Tax Portfolio</span>
            </button>
          </div>

          {/* Right Column: Recommended Allocation Breakdown & Strategic Insights */}
          <div className="lg:col-span-7 space-y-4">
            {/* Rupee Allocation Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>ELSS Mutual Funds</span>
                  <span className="bg-indigo-50 text-indigo-700 text-[9px] px-1.5 py-0.5 rounded font-mono">Sec 80C</span>
                </div>
                <div className="text-base font-bold text-slate-900 font-mono mt-1">
                  ₹{optimizedStrategy.elssAllocation.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-emerald-600 mt-0.5 font-medium flex items-center">
                  <TrendingUp className="w-3 h-3 mr-0.5" /> 13.5% Expected CAGR
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>Public Provident Fund</span>
                  <span className="bg-emerald-50 text-emerald-700 text-[9px] px-1.5 py-0.5 rounded font-mono">Sec 80C EEE</span>
                </div>
                <div className="text-base font-bold text-slate-900 font-mono mt-1">
                  ₹{optimizedStrategy.ppfAllocation.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-emerald-600 mt-0.5 font-medium flex items-center">
                  <ShieldCheck className="w-3 h-3 mr-0.5" /> 7.1% 100% Tax-Free
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>NPS Self 80CCD(1B)</span>
                  <span className="bg-purple-50 text-purple-700 text-[9px] px-1.5 py-0.5 rounded font-mono">Extra ₹50k</span>
                </div>
                <div className="text-base font-bold text-slate-900 font-mono mt-1">
                  ₹{optimizedStrategy.npsSelfAllocation.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-indigo-600 mt-0.5 font-medium flex items-center">
                  <Lock className="w-3 h-3 mr-0.5" /> 10.5% CAGR • Age 60
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-xs">
                <div className="flex items-center justify-between text-slate-500 text-[11px]">
                  <span>Corporate NPS 80CCD(2)</span>
                  <span className="bg-amber-50 text-amber-800 text-[9px] px-1.5 py-0.5 rounded font-mono">14% Basic</span>
                </div>
                <div className="text-base font-bold text-emerald-700 font-mono mt-1">
                  ₹{optimizedStrategy.npsEmployerAllocation.toLocaleString('en-IN')}
                </div>
                <div className="text-[10px] text-amber-700 mt-0.5 font-medium flex items-center">
                  <Zap className="w-3 h-3 mr-0.5" /> Valid in NEW Regime!
                </div>
              </div>
            </div>

            {/* Tax Savings Comparison Card */}
            <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center">
                <Award className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
                Annual Tax Reduction by Regime
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-800">Old Tax Regime</span>
                    <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded">All Deductions</span>
                  </div>
                  <div className="mt-2 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Total Chapter VI-A Deductions:</span>
                      <span className="font-mono font-medium">₹{optimizedStrategy.totalDeductionOldRegime.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-900 font-bold pt-1 border-t border-slate-200">
                      <span className="text-indigo-900">Direct Tax Saved (30% Slab + Cess):</span>
                      <span className="font-mono text-emerald-700">₹{optimizedStrategy.taxSavedOldRegime.toLocaleString('en-IN')} / yr</span>
                    </div>
                  </div>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-800">New Tax Regime (Sec 115BAC)</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-medium">Sec 80CCD(2)</span>
                  </div>
                  <div className="mt-2 space-y-1 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Eligible Employer NPS Deduction:</span>
                      <span className="font-mono font-medium">₹{optimizedStrategy.totalDeductionNewRegime.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between text-slate-900 font-bold pt-1 border-t border-slate-200">
                      <span className="text-indigo-900">Direct Tax Saved in New Regime:</span>
                      <span className="font-mono text-emerald-700">₹{optimizedStrategy.taxSavedNewRegime.toLocaleString('en-IN')} / yr</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 10-Year and 15-Year Projected Corpus */}
              <div className="mt-3 pt-3 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center space-x-2 text-xs">
                  <div className="w-8 h-8 rounded bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">10Y</div>
                  <div>
                    <div className="text-slate-500 text-[11px]">Projected 10-Year Corpus:</div>
                    <div className="font-bold text-slate-900 font-mono text-sm">₹{(optimizedStrategy.wealthProjected10Yrs / 100000).toFixed(1)} Lakhs</div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs">
                  <div className="w-8 h-8 rounded bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">15Y</div>
                  <div>
                    <div className="text-slate-500 text-[11px]">Projected 15-Year Corpus:</div>
                    <div className="font-bold text-slate-900 font-mono text-sm">₹{(optimizedStrategy.wealthProjected15Yrs / 10000000).toFixed(2)} Crores</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Strategic Advisory Tips */}
            <div className="bg-slate-900 text-white rounded-lg p-4 space-y-2">
              <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>FinCraft Tax Efficiency Execution Blueprint</span>
              </div>
              <div className="grid grid-cols-1 gap-2 pt-1 text-xs text-slate-300">
                {optimizedStrategy.strategicTips.map((tip, idx) => (
                  <div key={idx} className="flex items-start space-x-2 bg-slate-800/80 p-2.5 rounded border border-slate-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subview 2: Comprehensive Comparison Matrix */}
      {activeTabSubView === 'comparison' && (
        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                ELSS vs PPF vs NPS vs Tax-Saving FD Detailed Comparison Matrix
              </h2>
              <p className="text-[11px] text-slate-500">Comprehensive breakdown of tax sections, lock-in tenures, EEE/EET tax status, and expected compounding CAGR.</p>
            </div>
            <button
              onClick={() => onAskCopilot('Explain the EEE vs EET tax treatment between PPF, ELSS, and NPS in simple terms.')}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 mr-1" />
              Ask Copilot EEE vs EET
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <th className="p-2.5 font-semibold">Feature / Parameter</th>
                  <th className="p-2.5 font-semibold text-indigo-900 bg-indigo-50/50">ELSS Mutual Funds</th>
                  <th className="p-2.5 font-semibold text-emerald-900 bg-emerald-50/50">Public Provident Fund (PPF)</th>
                  <th className="p-2.5 font-semibold text-purple-900 bg-purple-50/50">NPS (Tier-1 Pension)</th>
                  <th className="p-2.5 font-semibold text-slate-700">5-Year Bank FD</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="p-2.5 font-medium text-slate-700 bg-slate-50/50">Tax Section</td>
                  <td className="p-2.5 font-mono text-indigo-700">Section 80C</td>
                  <td className="p-2.5 font-mono text-emerald-700">Section 80C</td>
                  <td className="p-2.5 font-mono text-purple-700">80CCD(1), 80CCD(1B), 80CCD(2)</td>
                  <td className="p-2.5 font-mono text-slate-600">Section 80C</td>
                </tr>

                <tr>
                  <td className="p-2.5 font-medium text-slate-700 bg-slate-50/50">Lock-in Period</td>
                  <td className="p-2.5 font-semibold text-indigo-700">3 Years (Shortest)</td>
                  <td className="p-2.5">15 Years (Partial post 6 yrs)</td>
                  <td className="p-2.5">Till Age 60 (Superannuation)</td>
                  <td className="p-2.5">5 Years (Strict)</td>
                </tr>

                <tr>
                  <td className="p-2.5 font-medium text-slate-700 bg-slate-50/50">Tax Treatment</td>
                  <td className="p-2.5">
                    <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-mono font-semibold">EET</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">12.5% LTCG above ₹1.25L</span>
                  </td>
                  <td className="p-2.5">
                    <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-mono font-semibold">EEE (Triple Exempt)</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">100% Tax-free maturity</span>
                  </td>
                  <td className="p-2.5">
                    <span className="bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-mono font-semibold">EET (60% Tax-Free)</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">60% lump sum tax-free</span>
                  </td>
                  <td className="p-2.5">
                    <span className="bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded font-mono font-semibold">ETT</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">Interest taxed at slab</span>
                  </td>
                </tr>

                <tr>
                  <td className="p-2.5 font-medium text-slate-700 bg-slate-50/50">Expected Return</td>
                  <td className="p-2.5 font-bold text-emerald-700">12% - 15% CAGR (Equity)</td>
                  <td className="p-2.5 font-bold text-slate-800">7.1% p.a. (Govt fixed)</td>
                  <td className="p-2.5 font-bold text-indigo-700">9.5% - 12% CAGR (Active choice)</td>
                  <td className="p-2.5 text-slate-600">6.5% - 7.0% p.a.</td>
                </tr>

                <tr>
                  <td className="p-2.5 font-medium text-slate-700 bg-slate-50/50">Maximum Annual Deduction</td>
                  <td className="p-2.5 font-mono">₹1,50,000</td>
                  <td className="p-2.5 font-mono">₹1,50,000</td>
                  <td className="p-2.5 font-mono text-purple-700 font-bold">₹1.5L + ₹50k + 14% Basic</td>
                  <td className="p-2.5 font-mono">₹1,50,000</td>
                </tr>

                <tr>
                  <td className="p-2.5 font-medium text-slate-700 bg-slate-50/50">Eligible in New Tax Regime?</td>
                  <td className="p-2.5 text-rose-600 font-medium">No</td>
                  <td className="p-2.5 text-rose-600 font-medium">No</td>
                  <td className="p-2.5 text-emerald-700 font-bold bg-emerald-50/30">
                    YES (Employer NPS 80CCD(2) up to 14% Basic)
                  </td>
                  <td className="p-2.5 text-rose-600 font-medium">No</td>
                </tr>

                <tr>
                  <td className="p-2.5 font-medium text-slate-700 bg-slate-50/50">Liquidity & Exit</td>
                  <td className="p-2.5 text-slate-700">Full withdrawal allowed after 3 years. SIP units redeemable staggered.</td>
                  <td className="p-2.5 text-slate-700">Partial withdrawal from 7th year. Loan allowed 3rd-6th year.</td>
                  <td className="p-2.5 text-slate-700">Up to 25% partial withdrawal after 3 yrs for house/medical; 60% lump sum at 60.</td>
                  <td className="p-2.5 text-slate-700">No premature withdrawal permitted.</td>
                </tr>

                <tr>
                  <td className="p-2.5 font-medium text-slate-700 bg-slate-50/50">15-Yr Corpus (₹1.5L/yr)</td>
                  <td className="p-2.5 font-bold font-mono text-emerald-700 text-sm">₹68.3 Lakhs (@ 13.5%)</td>
                  <td className="p-2.5 font-bold font-mono text-slate-800 text-sm">₹40.7 Lakhs (@ 7.1%)</td>
                  <td className="p-2.5 font-bold font-mono text-indigo-700 text-sm">₹53.8 Lakhs (@ 10.5%)</td>
                  <td className="p-2.5 font-mono text-slate-600">₹37.2 Lakhs (Pre-tax)</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subview 3: Deep-Dive Instrument Explorer */}
      {activeTabSubView === 'instruments' && (
        <div className="space-y-3">
          {/* Filter Chips */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-1">
            <span className="text-xs text-slate-500 font-medium">Filter Instruments:</span>
            {(['ALL', 'ELSS', 'PPF', 'NPS', 'OTHERS'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors cursor-pointer font-medium ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat === 'ALL' ? 'All Tax Savers' : cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredInstruments.map((inst) => (
              <div key={inst.id} className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-900 text-xs">{inst.name}</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="bg-slate-100 text-slate-700 text-[10px] px-1.5 py-0.5 rounded font-mono">
                        {inst.section}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${
                        inst.taxTreatment === 'EEE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : inst.taxTreatment === 'EET'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {inst.taxTreatment} Status
                      </span>
                      {inst.eligibleUnderNewRegime && (
                        <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] px-1.5 py-0.5 rounded font-medium">
                          New Regime Eligible
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-bold text-emerald-700 font-mono">
                      {inst.expectedReturnRate > 0 ? `${inst.expectedReturnRate}% CAGR` : 'Protection'}
                    </div>
                    <div className="text-[10px] text-slate-400">Lock-in: {inst.lockInPeriod}</div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{inst.description}</p>

                {/* Key Benefits List */}
                <div className="bg-slate-50 border border-slate-200 rounded p-2.5 space-y-1">
                  <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Key Advantages:</div>
                  {inst.keyBenefits.map((b, i) => (
                    <div key={i} className="flex items-start space-x-1.5 text-[11px] text-slate-700">
                      <CheckCircle2 className="w-3 h-3 text-indigo-600 flex-shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>

                {/* Withdrawal & Tax Rules */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                    <span className="text-slate-500 block text-[10px]">Lock-in Terms:</span>
                    <span className="text-slate-800 font-medium">{inst.lockInDetails}</span>
                  </div>
                  <div className="bg-slate-50 p-2 rounded border border-slate-100">
                    <span className="text-slate-500 block text-[10px]">Tax Savings (30% Slab):</span>
                    <span className="text-emerald-700 font-mono font-bold">₹{inst.taxSavingsOldRegime30.toLocaleString('en-IN')} / yr</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                  <span className="text-[10px] text-slate-500">Best for: <strong className="text-slate-700">{inst.suitableFor}</strong></span>
                  <button
                    onClick={() => onAskCopilot(`Give me a detailed tax and investment breakdown of ${inst.name} (${inst.section}) for an Indian tech employee.`)}
                    className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center cursor-pointer"
                  >
                    <span>Analyze</span>
                    <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subview 4: 15-Year Compounding Simulator */}
      {activeTabSubView === 'simulator' && (
        <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                15-Year Wealth Compounding Simulation (₹1,50,000 Annual Investment)
              </h2>
              <p className="text-[11px] text-slate-500">Comparing total maturity value and post-tax outcomes across ELSS, PPF, NPS, and Fixed Deposits.</p>
            </div>
            <span className="text-xs font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-200">
              Total Invested: ₹22,50,000
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* ELSS Card */}
            <div className="bg-indigo-50/50 border border-indigo-200 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-indigo-900">ELSS Mutual Funds</span>
                <span className="text-[10px] font-mono bg-indigo-100 text-indigo-800 px-1.5 py-0.5 rounded font-semibold">13.5% CAGR</span>
              </div>
              <div className="text-xl font-bold font-mono text-indigo-950">
                ₹68,34,500
              </div>
              <div className="text-[11px] space-y-1 text-slate-600 border-t border-indigo-200/60 pt-2">
                <div className="flex justify-between">
                  <span>Cumulative Tax Saved:</span>
                  <span className="font-mono text-emerald-700 font-semibold">₹7,02,000</span>
                </div>
                <div className="flex justify-between">
                  <span>Exit Tax Rate:</span>
                  <span className="font-mono text-slate-800">12.5% LTCG {`>`} ₹1.25L</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1">
                  <span>Net Post-Tax Wealth:</span>
                  <span className="font-mono text-emerald-800">₹63,20,000</span>
                </div>
              </div>
            </div>

            {/* NPS Card */}
            <div className="bg-purple-50/50 border border-purple-200 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-purple-900">NPS (Active 75% Equity)</span>
                <span className="text-[10px] font-mono bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-semibold">10.5% CAGR</span>
              </div>
              <div className="text-xl font-bold font-mono text-purple-950">
                ₹53,82,000
              </div>
              <div className="text-[11px] space-y-1 text-slate-600 border-t border-purple-200/60 pt-2">
                <div className="flex justify-between">
                  <span>Cumulative Tax Saved:</span>
                  <span className="font-mono text-emerald-700 font-semibold">₹7,02,000</span>
                </div>
                <div className="flex justify-between">
                  <span>Lump-sum Tax Free:</span>
                  <span className="font-mono text-emerald-700">60% (₹32.3L)</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1">
                  <span>Monthly Pension Annuity:</span>
                  <span className="font-mono text-purple-800">₹14,500 / mo</span>
                </div>
              </div>
            </div>

            {/* PPF Card */}
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-emerald-900">Public Provident Fund</span>
                <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-semibold">7.1% EEE</span>
              </div>
              <div className="text-xl font-bold font-mono text-emerald-950">
                ₹40,68,200
              </div>
              <div className="text-[11px] space-y-1 text-slate-600 border-t border-emerald-200/60 pt-2">
                <div className="flex justify-between">
                  <span>Cumulative Tax Saved:</span>
                  <span className="font-mono text-emerald-700 font-semibold">₹7,02,000</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax on Interest / Maturity:</span>
                  <span className="font-mono text-emerald-700 font-bold">₹0 (100% Tax-Free)</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1">
                  <span>Net Sovereign Corpus:</span>
                  <span className="font-mono text-emerald-800">₹40,68,200</span>
                </div>
              </div>
            </div>

            {/* Taxable FD Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-800">5-Yr Taxable Bank FD</span>
                <span className="text-[10px] font-mono bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-semibold">6.8% Pre-tax</span>
              </div>
              <div className="text-xl font-bold font-mono text-slate-800">
                ₹31,45,000
              </div>
              <div className="text-[11px] space-y-1 text-slate-600 border-t border-slate-200 pt-2">
                <div className="flex justify-between">
                  <span>Post-tax Net CAGR:</span>
                  <span className="font-mono text-rose-600 font-semibold">~4.68% (30% slab)</span>
                </div>
                <div className="flex justify-between">
                  <span>Annual TDS Deduction:</span>
                  <span className="font-mono text-slate-700">10% - 31.2%</span>
                </div>
                <div className="flex justify-between font-bold text-slate-900 pt-1">
                  <span>Net Wealth Accumulated:</span>
                  <span className="font-mono text-slate-800">₹31,45,000</span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Compounding Takeaways */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-2">
            <div className="font-semibold text-slate-800 flex items-center">
              <Info className="w-3.5 h-3.5 mr-1.5 text-indigo-600" />
              Tax Compounding Principle for Indian Investors:
            </div>
            <p className="text-slate-600 leading-relaxed">
              Investing ₹1.5 Lakhs annually in <strong>ELSS delivers ₹27.6 Lakhs more wealth than PPF</strong> and <strong>₹36.8 Lakhs more than Bank FDs</strong> over 15 years, even after accounting for the 12.5% LTCG tax. For long-term goals (7+ years), combine <strong>70% ELSS + 30% PPF</strong> to balance high equity compounding with guaranteed EEE liquidity.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

function SlidersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="4" x2="4" y1="21" y2="14" />
      <line x1="4" x2="4" y1="10" y2="3" />
      <line x1="12" x2="12" y1="21" y2="12" />
      <line x1="12" x2="12" y1="8" y2="3" />
      <line x1="20" x2="20" y1="21" y2="16" />
      <line x1="20" x2="20" y1="12" y2="3" />
      <line x1="1" x2="7" y1="14" y2="14" />
      <line x1="9" x2="15" y1="8" y2="8" />
      <line x1="17" x2="23" y1="16" y2="16" />
    </svg>
  );
}
