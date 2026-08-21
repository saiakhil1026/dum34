import React, { useState, useMemo } from 'react';
import { 
  SalaryBreakdown, 
  TaxDeductions, 
  TaxCalculationResult 
} from '../types';
import { 
  calculateNewRegimeTax, 
  calculateOldRegimeTax, 
  formatINR, 
  formatLakhsCr 
} from '../utils/taxEngine';
import { 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  HelpCircle, 
  ArrowRight, 
  TrendingDown, 
  Wallet, 
  Building, 
  HeartHandshake, 
  ShieldCheck,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface TaxCalculatorTabProps {
  salary: SalaryBreakdown;
  setSalary: React.Dispatch<React.SetStateAction<SalaryBreakdown>>;
  deductions: TaxDeductions;
  setDeductions: React.Dispatch<React.SetStateAction<TaxDeductions>>;
  onAskCopilot: (query: string) => void;
}

export const TaxCalculatorTab: React.FC<TaxCalculatorTabProps> = ({
  salary,
  setSalary,
  deductions,
  setDeductions,
  onAskCopilot,
}) => {
  const [showAdvancedDeductions, setShowAdvancedDeductions] = useState(false);

  const newRegime = useMemo(() => calculateNewRegimeTax(salary, deductions), [salary, deductions]);
  const oldRegime = useMemo(() => calculateOldRegimeTax(salary, deductions), [salary, deductions]);

  const taxDifference = oldRegime.totalTaxLiability - newRegime.totalTaxLiability;
  const isNewBetter = taxDifference >= 0;
  const recommendedRegime = isNewBetter ? 'New Regime (Sec 115BAC)' : 'Old Tax Regime';
  const annualSavings = Math.abs(taxDifference);
  const monthlySavings = Math.round(annualSavings / 12);

  const handleSalaryChange = (field: keyof SalaryBreakdown, value: number | boolean) => {
    setSalary(prev => {
      const updated = { ...prev, [field]: value };
      // Auto-adjust basic if CTC changes and basic was around 40-50%
      if (field === 'ctcAnnual' && typeof value === 'number') {
        updated.basicSalary = Math.round(value * 0.40);
        updated.hraReceived = Math.round(value * 0.20);
        updated.specialAllowance = Math.max(0, value - updated.basicSalary - updated.hraReceived - (value * 0.10));
        updated.employeePF = Math.round(Math.min(updated.basicSalary * 0.12, updated.basicSalary));
        updated.employerPF = updated.employeePF;
      }
      return updated;
    });
  };

  const handleDeductionChange = (field: keyof TaxDeductions, value: number) => {
    setDeductions(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-4">
      {/* Top Banner: High Density Recommendation Summary */}
      <div className={`p-4 rounded-xl border transition-all shadow-xs ${
        isNewBetter 
          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
          : 'bg-amber-50/80 border-amber-200 text-amber-950'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            <div className={`p-2 rounded-lg mt-0.5 ${isNewBetter ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`text-[10px] uppercase tracking-wider font-bold ${isNewBetter ? 'text-emerald-700' : 'text-amber-800'}`}>
                  Optimization Assessment
                </span>
                <span className="text-[10px] bg-white text-slate-600 px-1.5 py-0.5 rounded border border-slate-200 font-mono font-medium">
                  FY 2024-25 / FY 2025-26
                </span>
              </div>
              <h2 className="text-base font-bold text-slate-900 mt-0.5">
                {isNewBetter ? 'New Tax Regime (Section 115BAC) delivers optimal tax efficiency' : 'Old Tax Regime yields higher tax savings with deductions'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5 max-w-2xl">
                {isNewBetter
                  ? `You save ${formatINR(annualSavings)} annually (${formatINR(monthlySavings)}/month in-hand) under the New Regime due to revised slabs and ₹75,000 standard deduction.`
                  : `Due to significant exemptions (HRA + 80C + Home Loan 24b), Old Regime reduces your liability by ${formatINR(annualSavings)} annually.`
                }
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end w-full md:w-auto bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Recommended Selection</span>
            <span className="text-sm font-bold text-indigo-700">{recommendedRegime}</span>
            <span className="text-xs text-emerald-700 font-bold font-mono">
              Tax: {formatINR(isNewBetter ? newRegime.totalTaxLiability : oldRegime.totalTaxLiability)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Input Panels & Live Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left Column: Salary & Deductions Form (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Card 1: Salary Structure */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
              <div className="flex items-center space-x-2">
                <Wallet className="w-4 h-4 text-indigo-600" />
                <h3 className="font-bold text-slate-900 text-sm">Annual Salary & Compensation</h3>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">All figures in INR (₹)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Annual CTC */}
              <div className="sm:col-span-2">
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-slate-700">Annual Gross CTC (Cost to Company)</label>
                  <span className="text-indigo-600 font-bold font-mono">{formatLakhsCr(salary.ctcAnnual)}</span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-2 text-slate-400 font-medium text-xs">₹</span>
                  <input
                    type="number"
                    value={salary.ctcAnnual}
                    onChange={(e) => handleSalaryChange('ctcAnnual', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-7 pr-3 py-1.5 text-slate-900 font-bold text-sm focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600/30 transition-colors"
                    step="50000"
                  />
                </div>
                {/* Quick CTC Chips */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[1200000, 2500000, 4500000, 7500000, 12000000].map(val => (
                    <button
                      key={val}
                      onClick={() => handleSalaryChange('ctcAnnual', val)}
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                        salary.ctcAnnual === val 
                          ? 'bg-indigo-50 border-indigo-300 text-indigo-700' 
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      {formatLakhsCr(val)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Basic Salary */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Basic Salary (Annual)</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={salary.basicSalary}
                    onChange={(e) => handleSalaryChange('basicSalary', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <span className="text-[10px] text-slate-400">{(salary.basicSalary / (salary.ctcAnnual || 1) * 100).toFixed(0)}% of CTC</span>
              </div>

              {/* HRA Received */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">HRA Received (Annual)</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={salary.hraReceived}
                    onChange={(e) => handleSalaryChange('hraReceived', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              {/* Rent Paid */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Rent Paid (Annual)</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={salary.rentPaidAnnual}
                    onChange={(e) => handleSalaryChange('rentPaidAnnual', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                    placeholder="e.g. 360000"
                  />
                </div>
                <span className="text-[10px] text-slate-400">{formatINR(Math.round(salary.rentPaidAnnual / 12))}/month</span>
              </div>

              {/* Metro Toggle */}
              <div className="flex flex-col justify-center">
                <label className="text-xs font-semibold text-slate-700 mb-1">City Type for HRA (50% vs 40%)</label>
                <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                  <button
                    onClick={() => handleSalaryChange('isMetroCity', true)}
                    className={`flex-1 py-0.5 text-xs rounded font-medium transition-colors cursor-pointer ${
                      salary.isMetroCity ? 'bg-white text-indigo-700 shadow-2xs font-bold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Metro (Delhi, Mum, Blr, Kol, Chn)
                  </button>
                  <button
                    onClick={() => handleSalaryChange('isMetroCity', false)}
                    className={`flex-1 py-0.5 text-xs rounded font-medium transition-colors cursor-pointer ${
                      !salary.isMetroCity ? 'bg-white text-indigo-700 shadow-2xs font-bold' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Non-Metro
                  </button>
                </div>
              </div>

              {/* Employee EPF */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Employee EPF (12% of Basic)</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={salary.employeePF}
                    onChange={(e) => handleSalaryChange('employeePF', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              {/* Special Allowance & Variable Bonus */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Special / Other Allowances</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={salary.specialAllowance}
                    onChange={(e) => handleSalaryChange('specialAllowance', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Chapter VI-A Deductions (Crucial for Old Regime comparison) */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm">Tax Deductions (Chapter VI-A & Sec 24b)</h3>
              </div>
              <span className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-medium">
                Active in Old Regime
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Section 80C */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-slate-700">Section 80C (PPF, ELSS, EPF, Term)</label>
                  <span className="text-slate-400 font-mono text-[10px]">Max ₹1.5L</span>
                </div>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={deductions.section80C}
                    onChange={(e) => handleDeductionChange('section80C', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                    placeholder="150000"
                  />
                </div>
              </div>

              {/* Section 80CCD(1B) NPS */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-slate-700">NPS Self 80CCD(1B) (Additional)</label>
                  <span className="text-slate-400 font-mono text-[10px]">Max ₹50k</span>
                </div>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={deductions.section80CCD_1B}
                    onChange={(e) => handleDeductionChange('section80CCD_1B', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                    placeholder="50000"
                  />
                </div>
              </div>

              {/* Section 80D Self Health Insurance */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-slate-700">80D Health Insurance (Self & Family)</label>
                  <span className="text-slate-400 font-mono text-[10px]">Max ₹25k</span>
                </div>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={deductions.section80D_Self}
                    onChange={(e) => handleDeductionChange('section80D_Self', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                    placeholder="25000"
                  />
                </div>
              </div>

              {/* Section 80D Parents */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-slate-700">80D Parents Health Insurance</label>
                  <span className="text-slate-400 font-mono text-[10px]">Max ₹50k</span>
                </div>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={deductions.section80D_Parents}
                    onChange={(e) => handleDeductionChange('section80D_Parents', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                    placeholder="50000"
                  />
                </div>
              </div>

              {/* Section 24b Home Loan Interest */}
              <div className="sm:col-span-2">
                <div className="flex justify-between text-xs mb-1">
                  <label className="font-semibold text-slate-700">Section 24(b) Home Loan Interest (Self Occupied)</label>
                  <span className="text-slate-400 font-mono text-[10px]">Max ₹2,00,000</span>
                </div>
                <div className="relative">
                  <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                  <input
                    type="number"
                    value={deductions.section24b_HomeLoan}
                    onChange={(e) => handleDeductionChange('section24b_HomeLoan', Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                    placeholder="200000"
                  />
                </div>
              </div>
            </div>

            {/* Collapsible Advanced Deductions */}
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <button
                onClick={() => setShowAdvancedDeductions(!showAdvancedDeductions)}
                className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center font-semibold cursor-pointer"
              >
                {showAdvancedDeductions ? <ChevronUp className="w-3.5 h-3.5 mr-1" /> : <ChevronDown className="w-3.5 h-3.5 mr-1" />}
                {showAdvancedDeductions ? 'Hide other deductions' : 'Show Employer NPS 80CCD(2), 80E Education loan & donations'}
              </button>

              {showAdvancedDeductions && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-100">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <label className="font-semibold text-slate-700">Employer NPS 80CCD(2)</label>
                      <span className="text-emerald-600 text-[10px] font-bold">Allowed in BOTH regimes</span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                      <input
                        type="number"
                        value={deductions.section80CCD_2}
                        onChange={(e) => handleDeductionChange('section80CCD_2', Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                        placeholder="Up to 14% of Basic"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Section 80E (Education Loan Interest)</label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1.5 text-slate-400 text-xs">₹</span>
                      <input
                        type="number"
                        value={deductions.section80E_EducationLoan}
                        onChange={(e) => handleDeductionChange('section80E_EducationLoan', Number(e.target.value))}
                        className="w-full bg-white border border-slate-300 rounded-lg pl-6 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Side-by-Side Regime Comparison (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Regime Comparison Cards */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <h3 className="font-bold text-slate-900 text-sm mb-3 flex items-center justify-between">
              <span>Dual Regime Comparison</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Exact Computation</span>
            </h3>

            <div className="grid grid-cols-2 gap-2.5">
              {/* New Regime Card */}
              <div className={`p-3 rounded-lg border transition-all ${
                isNewBetter 
                  ? 'bg-emerald-50/60 border-emerald-300 ring-1 ring-emerald-400/30' 
                  : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">New Regime</span>
                  {isNewBetter && <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold uppercase">Optimal</span>}
                </div>
                <div className="mt-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Tax Payable</span>
                  <div className="text-lg font-bold text-emerald-700 font-mono">
                    {formatINR(newRegime.totalTaxLiability)}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Effective: <span className="text-slate-800 font-bold">{newRegime.effectiveTaxRate.toFixed(1)}%</span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200/80 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Std. Deduction:</span>
                    <span className="text-slate-800 font-mono font-medium">{formatINR(newRegime.standardDeduction)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Taxable Income:</span>
                    <span className="text-slate-800 font-mono font-medium">{formatINR(newRegime.netTaxableIncome)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-200">
                    <span className="font-semibold text-slate-700">Monthly In-Hand:</span>
                    <span className="text-emerald-700 font-bold font-mono">{formatINR(newRegime.monthlyInHand)}</span>
                  </div>
                </div>
              </div>

              {/* Old Regime Card */}
              <div className={`p-3 rounded-lg border transition-all ${
                !isNewBetter 
                  ? 'bg-amber-50/60 border-amber-300 ring-1 ring-amber-400/30' 
                  : 'bg-slate-50 border-slate-200'
              }`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">Old Regime</span>
                  {!isNewBetter && <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded font-bold uppercase">Optimal</span>}
                </div>
                <div className="mt-2">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Tax Payable</span>
                  <div className="text-lg font-bold text-amber-700 font-mono">
                    {formatINR(oldRegime.totalTaxLiability)}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Effective: <span className="text-slate-800 font-bold">{oldRegime.effectiveTaxRate.toFixed(1)}%</span>
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-200/80 space-y-1 text-xs">
                  <div className="flex justify-between text-slate-500">
                    <span>Exemptions:</span>
                    <span className="text-slate-800 font-mono font-medium">{formatINR(oldRegime.totalExemptions)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Deductions:</span>
                    <span className="text-slate-800 font-mono font-medium">{formatINR(oldRegime.totalDeductionsChapterVIA)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500 pt-1 border-t border-slate-200">
                    <span className="font-semibold text-slate-700">Monthly In-Hand:</span>
                    <span className="text-amber-700 font-bold font-mono">{formatINR(oldRegime.monthlyInHand)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Monthly Paycheck Breakdown */}
            <div className="mt-4 p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs font-bold text-slate-800 block mb-2">
                Monthly Net In-Hand Salary Breakdown ({recommendedRegime})
              </span>
              
              {(() => {
                const active = isNewBetter ? newRegime : oldRegime;
                const monthlyGross = Math.round(salary.ctcAnnual / 12);
                return (
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between py-0.5 border-b border-slate-200">
                      <span className="text-slate-600">Gross Monthly Earnings:</span>
                      <span className="font-bold text-slate-900 font-mono">{formatINR(monthlyGross)}</span>
                    </div>
                    <div className="flex justify-between py-0.5 text-rose-600">
                      <span>Monthly Income Tax (TDS):</span>
                      <span className="font-mono font-semibold">-{formatINR(active.monthlyTDS)}</span>
                    </div>
                    <div className="flex justify-between py-0.5 text-rose-600">
                      <span>Employee Provident Fund (EPF):</span>
                      <span className="font-mono font-semibold">-{formatINR(active.monthlyEPF)}</span>
                    </div>
                    <div className="flex justify-between py-0.5 text-rose-600">
                      <span>Professional Tax (PT):</span>
                      <span className="font-mono font-semibold">-{formatINR(active.monthlyProfessionalTax || 200)}</span>
                    </div>
                    <div className="flex justify-between py-1.5 border-t border-slate-200 text-xs font-bold bg-white px-2 rounded border border-slate-200 text-emerald-700 shadow-2xs mt-1">
                      <span>Net In-Hand Paycheck:</span>
                      <span className="font-mono">{formatINR(active.monthlyInHand)}/mo</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Quick AI Tax Consultation Button */}
            <div className="mt-3">
              <button
                onClick={() => onAskCopilot(`Explain the optimal tax saving strategy for my CTC of ${formatINR(salary.ctcAnnual)}. Should I switch to New Regime or claim full HRA and NPS?`)}
                className="w-full py-2 px-3 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>Ask AI: Optimize Tax on ₹{salary.ctcAnnual.toLocaleString('en-IN')}</span>
              </button>
            </div>
          </div>

          {/* New Slabs Breakdown Breakdown Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5">
              Section 115BAC Slabs & Tax Split (New Regime)
            </h4>
            <div className="space-y-1 text-xs">
              {newRegime.slabBreakdown.map((s, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 px-2 rounded bg-slate-50 border border-slate-100">
                  <div className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                    <span className="text-slate-700 font-medium">{s.bracket}</span>
                    <span className="text-slate-400 text-[11px]">({s.rate}%)</span>
                  </div>
                  <span className={`font-mono ${s.tax > 0 ? 'text-slate-900 font-bold' : 'text-slate-400'}`}>
                    {formatINR(s.tax)}
                  </span>
                </div>
              ))}
              {newRegime.rebate87A > 0 && (
                <div className="flex justify-between py-1 px-2 text-emerald-700 bg-emerald-50 border border-emerald-200 rounded font-bold">
                  <span>Sec 87A Rebate:</span>
                  <span>-{formatINR(newRegime.rebate87A)}</span>
                </div>
              )}
              {newRegime.cess > 0 && (
                <div className="flex justify-between py-1 px-2 text-slate-600 bg-slate-50 border border-slate-100 rounded">
                  <span>4% Health & Education Cess:</span>
                  <span className="font-mono text-slate-800 font-medium">{formatINR(newRegime.cess)}</span>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
