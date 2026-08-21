import React, { useState, useMemo } from 'react';
import { WealthProfile } from '../types';
import { calculateWealthPlan } from '../utils/wealthAdvisoryEngine';
import { formatINR, formatLakhsCr } from '../utils/taxEngine';
import { 
  PieChart as PieChartIcon, 
  TrendingUp, 
  ShieldCheck, 
  Flame, 
  Sparkles, 
  Target, 
  Compass, 
  CheckCircle,
  HelpCircle,
  Clock,
  Briefcase
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Legend 
} from 'recharts';

interface WealthPlannerTabProps {
  onAskCopilot: (query: string) => void;
}

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ec4899'];

export const WealthPlannerTab: React.FC<WealthPlannerTabProps> = ({ onAskCopilot }) => {
  const [profile, setProfile] = useState<WealthProfile>({
    monthlyGrossIncome: 375000, // ₹45L CTC
    monthlyFixedLivingExpenses: 95000,
    existingLiquidEmergencyFund: 450000,
    targetRetirementAge: 48,
    currentAge: 29,
    existingNetWorth: 3800000,
    riskTolerance: 'Moderate',
    hasUSRSUs: true,
    monthlyRSUVestingINR: 100000,
    dependentsCount: 2,
    existingEPF_PPF: 1200000,
    existingDirectEquity: 1800000,
    existingGold: 350000,
    existingRealEstate: 0,
    annualInflationPercent: 6.5,
    expectedPortfolioReturnPercent: 12.5,
  });

  const plan = useMemo(() => calculateWealthPlan(profile), [profile]);

  // Generate FIRE projection curve data
  const projectionData = useMemo(() => {
    const data = [];
    const years = Math.max(1, profile.targetRetirementAge - profile.currentAge);
    let corpus = profile.existingNetWorth;
    const monthlySIP = plan.monthlyAllocations.longTermWealthEquity.amount + 
                       plan.monthlyAllocations.shortTermDebtTaxSaver.amount + 
                       plan.monthlyAllocations.satelliteGoldAndDiversification.amount;
    const returnRate = (profile.expectedPortfolioReturnPercent || 12.5) / 100;
    const inflation = (profile.annualInflationPercent || 6.5) / 100;

    for (let y = 0; y <= years; y += 2) {
      const age = profile.currentAge + y;
      const targetReq = Math.round(plan.fireProjections.fireCorpusRequired * Math.pow(1 + inflation, y - years));
      data.push({
        age: `Age ${age}`,
        projectedWealth: Math.round(corpus),
        targetFireGoal: Math.max(0, targetReq),
      });
      // Compound for 2 years
      for (let m = 0; m < 24; m++) {
        corpus = (corpus + monthlySIP) * (1 + returnRate / 12);
      }
    }
    return data;
  }, [profile, plan]);

  const pieData = [
    { name: 'Core Indian Equity (Index/Flexi)', value: plan.monthlyAllocations.longTermWealthEquity.amount * 0.65 },
    { name: 'Mid & Small Cap Growth', value: plan.monthlyAllocations.longTermWealthEquity.amount * 0.35 },
    { name: 'Fixed Income & EPF/PPF', value: plan.monthlyAllocations.shortTermDebtTaxSaver.amount },
    { name: 'US Tech RSUs & Global', value: plan.monthlyAllocations.satelliteGoldAndDiversification.amount * 0.60 },
    { name: 'Gold / SGB / REITs', value: plan.monthlyAllocations.satelliteGoldAndDiversification.amount * 0.40 },
  ];

  return (
    <div className="space-y-4">
      {/* Top Banner: FIRE Status & Overview */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            <div className="p-2 rounded bg-amber-50 text-amber-600 border border-amber-200 mt-0.5">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xs uppercase tracking-wider font-bold text-amber-700">Personalized Wealth Advisory</span>
                <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-mono">
                  Target Age: {profile.targetRetirementAge} ({plan.fireProjections.yearsToFIRE} yrs to FIRE)
                </span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Projected Corpus at Age {profile.targetRetirementAge}: <span className="text-emerald-700">{formatLakhsCr(plan.fireProjections.projectedCorpusAtRetirement)}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
                Target FIRE corpus required is {formatLakhsCr(plan.fireProjections.fireCorpusRequired)} (factoring {profile.annualInflationPercent}% Indian CPI inflation). Monthly sustainable post-retirement withdrawal: {formatINR(plan.fireProjections.monthlySustainableWithdrawalPostRetirement)}.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end w-full md:w-auto bg-slate-50 p-2.5 rounded-lg border border-slate-200">
            <span className="text-[11px] text-slate-500 font-medium">Total Monthly Investable Surplus</span>
            <span className="text-lg font-bold text-emerald-700">
              {formatINR(plan.monthlyAllocations.longTermWealthEquity.amount + plan.monthlyAllocations.shortTermDebtTaxSaver.amount + plan.monthlyAllocations.satelliteGoldAndDiversification.amount)}/mo
            </span>
            <span className="text-xs text-slate-500">
              Living: {formatINR(plan.monthlyAllocations.livingExpenses.amount)} ({plan.monthlyAllocations.livingExpenses.percentage}%)
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: User Controls + Asset Allocation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left: Input Sliders & Persona Config (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-3">
            <h3 className="font-semibold text-slate-900 text-sm pb-2 border-b border-slate-200 flex items-center justify-between">
              <span>Financial Profile Controls</span>
              <span className="text-xs font-normal text-slate-500">Interactive</span>
            </h3>

            {/* Monthly Gross Income */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-700 font-medium">Monthly Gross Salary (before tax)</span>
                <span className="font-bold text-amber-700">{formatINR(profile.monthlyGrossIncome)}</span>
              </div>
              <input
                type="range"
                min="100000"
                max="1000000"
                step="25000"
                value={profile.monthlyGrossIncome}
                onChange={e => setProfile(prev => ({ ...prev, monthlyGrossIncome: Number(e.target.value) }))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <span className="text-[10px] text-slate-500">Annual Gross: {formatLakhsCr(profile.monthlyGrossIncome * 12)}</span>
            </div>

            {/* Monthly Living Expenses */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-700 font-medium">Monthly Fixed Living Expenses</span>
                <span className="font-bold text-slate-800">{formatINR(profile.monthlyFixedLivingExpenses)}</span>
              </div>
              <input
                type="range"
                min="30000"
                max="300000"
                step="5000"
                value={profile.monthlyFixedLivingExpenses}
                onChange={e => setProfile(prev => ({ ...prev, monthlyFixedLivingExpenses: Number(e.target.value) }))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
              <span className="text-[10px] text-slate-500">Rent/EMI, groceries, utilities, school</span>
            </div>

            {/* Existing Net Worth */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-700 font-medium">Existing Net Worth (Investments)</span>
                <span className="font-bold text-emerald-700">{formatLakhsCr(profile.existingNetWorth)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="25000000"
                step="250000"
                value={profile.existingNetWorth}
                onChange={e => setProfile(prev => ({ ...prev, existingNetWorth: Number(e.target.value) }))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

            {/* Current Age vs Retirement Age */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Current Age</label>
                <input
                  type="number"
                  value={profile.currentAge}
                  onChange={e => setProfile(prev => ({ ...prev, currentAge: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Target Retirement Age</label>
                <input
                  type="number"
                  value={profile.targetRetirementAge}
                  onChange={e => setProfile(prev => ({ ...prev, targetRetirementAge: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Risk Appetite */}
            <div>
              <label className="block text-[11px] font-medium text-slate-700 mb-1">Risk Appetite & Asset Split</label>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {(['Conservative', 'Moderate', 'Aggressive'] as const).map(risk => (
                  <button
                    key={risk}
                    onClick={() => setProfile(prev => ({ ...prev, riskTolerance: risk }))}
                    className={`py-1 rounded text-xs font-medium transition-colors ${
                      profile.riskTolerance === risk
                        ? 'bg-slate-900 text-white font-semibold shadow-2xs'
                        : 'bg-white border border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {risk}
                  </button>
                ))}
              </div>
            </div>

            {/* US RSU Toggle */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
              <div>
                <span className="font-medium text-slate-800 block">Has US Tech RSUs (Google/MSFT/Meta)</span>
                <span className="text-[10px] text-slate-500">Auto-includes currency diversification & Schedule FA</span>
              </div>
              <input
                type="checkbox"
                checked={profile.hasUSRSUs}
                onChange={e => setProfile(prev => ({ ...prev, hasUSRSUs: e.target.checked }))}
                className="w-4 h-4 text-indigo-600 rounded bg-white border-slate-300"
              />
            </div>
          </div>

          {/* Emergency Fund Health Card */}
          <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <h4 className="font-semibold text-slate-900 text-xs">Emergency Fund Health (6 Months)</h4>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                plan.emergencyFundShortfall === 0 
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                  : 'bg-amber-50 text-amber-700 border border-amber-200'
              }`}>
                {plan.emergencyFundShortfall === 0 ? 'Fully Funded' : 'Shortfall Detected'}
              </span>
            </div>

            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span className="text-slate-500">Target 6-Month Buffer:</span>
                <span className="font-semibold text-slate-900">{formatINR(plan.emergencyFundRequired)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Current Liquid Reserve:</span>
                <span className="font-semibold text-slate-800">{formatINR(profile.existingLiquidEmergencyFund)}</span>
              </div>
              {plan.emergencyFundShortfall > 0 && (
                <div className="flex justify-between text-amber-800 font-semibold pt-1 border-t border-slate-200">
                  <span>Recommended Monthly Top-up:</span>
                  <span>{formatINR(plan.monthlyAllocations.emergencyReserve.amount)}/mo</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Charts & Actionable Instrument Allocation (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* FIRE Compounding Wealth Chart */}
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">FIRE Net Worth Trajectory (Inflation Adjusted)</h3>
                <span className="text-xs text-slate-500">Compounding at {profile.expectedPortfolioReturnPercent}% vs {profile.annualInflationPercent}% Inflation</span>
              </div>
              <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono">
                Age {profile.currentAge} → {profile.targetRetirementAge}
              </span>
            </div>

            <div className="h-56 w-full pt-1">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projectionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="age" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={val => `₹${(val / 10000000).toFixed(1)}Cr`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '0.5rem', fontSize: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    formatter={(val: any) => [formatLakhsCr(Number(val)), '']}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="projectedWealth" name="Projected Wealth (Corpus)" stroke="#10b981" strokeWidth={2.5} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="targetFireGoal" name="Target FIRE Threshold" stroke="#f59e0b" strokeWidth={2} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Actionable Allocation Breakdown Table */}
          <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-2xs space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
              <div className="flex items-center space-x-2">
                <Compass className="w-4 h-4 text-indigo-600" />
                <h3 className="font-semibold text-slate-900 text-sm">Recommended Monthly Asset Allocation</h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">Tailored for Indian Tech Earners</span>
            </div>

            <div className="space-y-2">
              {plan.assetClassDistribution.map((item, idx) => (
                <div key={idx} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                      <span className="font-semibold text-slate-900">{item.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-emerald-700 text-xs">{formatINR(item.monthlyAmount)}</span>
                      <span className="text-[11px] text-slate-500 ml-1">({item.percentage}%)</span>
                    </div>
                  </div>

                  <div className="text-slate-600">
                    <strong className="text-slate-500 font-medium">Instruments: </strong>
                    {item.recommendedHoldings}
                  </div>

                  <div className="text-[11px] text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    <strong>Tax Tip: </strong>{item.taxEfficiencyTip}
                  </div>
                </div>
              ))}
            </div>

            {/* AI Advisor Button */}
            <div className="pt-1">
              <button
                onClick={() => onAskCopilot(`Generate a detailed step-by-step wealth roadmap for my profile (Age ${profile.currentAge}, Monthly Income ${formatINR(profile.monthlyGrossIncome)}, Target FIRE at Age ${profile.targetRetirementAge}). How should I rebalance between Indian index funds, US RSUs, and Sovereign Gold Bonds?`)}
                className="w-full py-2 px-3 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium flex items-center justify-center space-x-2 transition-colors cursor-pointer shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Ask AI Copilot to Customize Wealth & Rebalancing Roadmap</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
