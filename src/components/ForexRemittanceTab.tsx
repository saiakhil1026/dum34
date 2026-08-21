import React, { useState } from 'react';
import { ForexRateItem } from '../types';
import { INITIAL_FOREX_RATES } from '../utils/financialData';
import { formatINR, formatLakhsCr } from '../utils/taxEngine';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  ArrowRightLeft, 
  HelpCircle, 
  Sparkles, 
  ShieldCheck, 
  Layers, 
  Calculator,
  Building2,
  FileCheck
} from 'lucide-react';

interface ForexRemittanceTabProps {
  onAskCopilot: (query: string) => void;
}

export const ForexRemittanceTab: React.FC<ForexRemittanceTabProps> = ({ onAskCopilot }) => {
  const [rates, setRates] = useState<ForexRateItem[]>(INITIAL_FOREX_RATES);

  // RSU Rule 115 Calculator State
  const [rsuCalc, setRsuCalc] = useState({
    ticker: 'Alphabet Inc (GOOGL)',
    vestingPriceUSD: 178.50,
    sharesVested: 75,
    sbiTTRate: 87.05, // SBI TT Buying Rate
    taxBracketPercent: 35.88, // 30% + 15% surcharge + 4% cess
  });

  // LRS 20% TCS Calculator State
  const [lrsCalc, setLrsCalc] = useState({
    remittancePurpose: 'Overseas Equity Investment (US Stocks / ETFs)',
    totalRemittanceINR: 1500000, // ₹15 Lakhs
    isEducationMedical: false,
  });

  // Calculations for RSU
  const totalUSDValue = rsuCalc.vestingPriceUSD * rsuCalc.sharesVested;
  const taxablePerquisiteINR = Math.round(totalUSDValue * rsuCalc.sbiTTRate);
  const estimatedTDS_INR = Math.round(taxablePerquisiteINR * (rsuCalc.taxBracketPercent / 100));
  const sharesSoldToCover = Math.ceil(estimatedTDS_INR / (rsuCalc.vestingPriceUSD * rsuCalc.sbiTTRate));
  const netSharesDelivered = Math.max(0, rsuCalc.sharesVested - sharesSoldToCover);

  // Calculations for LRS TCS
  const thresholdINR = 700000;
  const excessAboveThreshold = Math.max(0, lrsCalc.totalRemittanceINR - thresholdINR);
  const tcsRate = lrsCalc.isEducationMedical ? 0.05 : 0.20; // 20% for overseas investment
  const tcsAmountINR = Math.round(excessAboveThreshold * tcsRate);
  const totalFundRequiredINR = lrsCalc.totalRemittanceINR + tcsAmountINR;

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs uppercase tracking-wider font-bold text-amber-700">Cross-Border Wealth & FX Desk</span>
            <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono">
              Rule 115 & LRS TCS Engine
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900 mt-0.5">
            US Tech RSU Vesting Taxation & Foreign Remittances
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 max-w-2xl">
            Compute perquisite values according to Income Tax Rule 115 (SBI TT Buying Rates) and manage 20% TCS thresholds under the Liberalised Remittance Scheme.
          </p>
        </div>

        <button
          onClick={() => onAskCopilot('Explain Income Tax Rule 115 for US RSU vesting: how SBI TT buying rate applies, perquisite tax in Form 16, and capital gains on later sale.')}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded text-xs font-medium flex items-center space-x-1.5 transition-colors cursor-pointer shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Ask AI on Rule 115 & RSU Taxation</span>
        </button>
      </div>

      {/* Spot Forex Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {rates.map(rate => (
          <div key={rate.pair} className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs space-y-1.5">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-900 text-xs">{rate.pair}</span>
              <span className={`text-xs flex items-center font-medium ${
                rate.changePercent >= 0 ? 'text-emerald-700' : 'text-rose-600'
              }`}>
                {rate.changePercent >= 0 ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                {rate.changePercent}%
              </span>
            </div>

            <div className="text-lg font-bold text-slate-900 font-mono">
              ₹{rate.rate.toFixed(2)}
            </div>

            <div className="pt-1.5 border-t border-slate-100 text-[11px] text-slate-500 space-y-0.5">
              <div className="flex justify-between">
                <span>SBI TT Buying:</span>
                <span className="text-amber-800 font-mono font-semibold">₹{rate.sbiTTBuyingRate}</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span>24h Range:</span>
                <span className="text-slate-400 font-mono">{rate.low24h} - {rate.high24h}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: RSU Vesting Calculator + LRS TCS Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left: US Tech RSU Vesting & Perquisite Tax Engine (6 Cols) */}
        <div className="lg:col-span-6 bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
            <div className="flex items-center space-x-2">
              <Calculator className="w-4 h-4 text-indigo-600" />
              <h3 className="font-semibold text-slate-900 text-sm">US RSU Vesting Tax Calculator (Rule 115)</h3>
            </div>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-mono">
              Perquisite Value
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <label className="block text-slate-700 font-medium mb-1">Company / RSU Ticker</label>
              <input
                type="text"
                value={rsuCalc.ticker}
                onChange={e => setRsuCalc(prev => ({ ...prev, ticker: e.target.value }))}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 text-xs focus:border-indigo-600 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Vesting Price (USD)</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1 text-slate-400">$</span>
                  <input
                    type="number"
                    value={rsuCalc.vestingPriceUSD}
                    onChange={e => setRsuCalc(prev => ({ ...prev, vestingPriceUSD: Number(e.target.value) }))}
                    className="w-full bg-white border border-slate-300 rounded pl-6 pr-2.5 py-1 text-slate-900 text-xs focus:border-indigo-600 focus:outline-hidden"
                    step="0.1"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Shares Vested</label>
                <input
                  type="number"
                  value={rsuCalc.sharesVested}
                  onChange={e => setRsuCalc(prev => ({ ...prev, sharesVested: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 text-xs focus:border-indigo-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">SBI TT Buying Rate (INR/USD)</label>
                <div className="relative">
                  <span className="absolute left-2.5 top-1 text-slate-400">₹</span>
                  <input
                    type="number"
                    value={rsuCalc.sbiTTRate}
                    onChange={e => setRsuCalc(prev => ({ ...prev, sbiTTRate: Number(e.target.value) }))}
                    className="w-full bg-white border border-slate-300 rounded pl-6 pr-2.5 py-1 text-slate-900 text-xs focus:border-indigo-600 focus:outline-hidden"
                    step="0.05"
                  />
                </div>
                <span className="text-[10px] text-slate-400">Last day of previous month</span>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Tax Bracket + Surcharge (%)</label>
                <input
                  type="number"
                  value={rsuCalc.taxBracketPercent}
                  onChange={e => setRsuCalc(prev => ({ ...prev, taxBracketPercent: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 text-xs focus:border-indigo-600 focus:outline-hidden"
                  step="0.1"
                />
              </div>
            </div>

            {/* Results Card */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 mt-3 text-xs">
              <div className="flex justify-between py-0.5 border-b border-slate-200">
                <span className="text-slate-500">Total Vested USD Value:</span>
                <span className="font-semibold text-slate-900 font-mono">${totalUSDValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
              </div>

              <div className="flex justify-between py-0.5 border-b border-slate-200">
                <span className="text-slate-500">Taxable Perquisite Income (INR):</span>
                <span className="font-bold text-amber-800 font-mono">{formatINR(taxablePerquisiteINR)}</span>
              </div>

              <div className="flex justify-between py-0.5 text-rose-700">
                <span>Perquisite TDS Liability ({rsuCalc.taxBracketPercent}%):</span>
                <span className="font-bold font-mono">{formatINR(estimatedTDS_INR)}</span>
              </div>

              <div className="flex justify-between py-0.5 text-slate-700">
                <span>Estimated Shares Sold-to-Cover:</span>
                <span className="font-semibold">{sharesSoldToCover} shares</span>
              </div>

              <div className="flex justify-between py-1.5 border-t border-slate-200 text-emerald-800 font-bold text-xs bg-emerald-50 px-2 rounded">
                <span>Net Shares Credited to Demat:</span>
                <span>{netSharesDelivered} shares ({formatINR(netSharesDelivered * rsuCalc.vestingPriceUSD * rsuCalc.sbiTTRate)})</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500">
              <strong>Statutory Rule 115 Note:</strong> The perquisite value forms your <strong>Cost of Acquisition</strong> when you sell these shares in the future for computing Capital Gains in Schedule CG of ITR-2.
            </p>
          </div>
        </div>

        {/* Right: LRS Remittance & 20% TCS Tracker (6 Cols) */}
        <div className="lg:col-span-6 bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
            <div className="flex items-center space-x-2">
              <ArrowRightLeft className="w-4 h-4 text-indigo-600" />
              <h3 className="font-semibold text-slate-900 text-sm">LRS Overseas Remittance & 20% TCS Tracker</h3>
            </div>
            <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200 font-mono">
              Sec 206C(1G)
            </span>
          </div>

          <div className="space-y-2.5 text-xs">
            <div>
              <label className="block text-slate-700 font-medium mb-1">Remittance Purpose</label>
              <select
                value={lrsCalc.remittancePurpose}
                onChange={e => setLrsCalc(prev => ({ 
                  ...prev, 
                  remittancePurpose: e.target.value,
                  isEducationMedical: e.target.value.includes('Education') 
                }))}
                className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-900 text-xs focus:border-indigo-600 focus:outline-hidden"
              >
                <option value="Overseas Equity Investment (US Stocks / ETFs)">Overseas Equity Investment (US Stocks / ETFs / Brokerage)</option>
                <option value="Foreign Travel / Leisure Tour Packages">Foreign Travel / Luxury Tour Packages</option>
                <option value="Education / Higher Studies Abroad">Education / Higher Studies Abroad (5% TCS above ₹7L)</option>
                <option value="Medical Treatment Overseas">Medical Treatment Overseas (5% TCS above ₹7L)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <label className="text-slate-700 font-medium">Total Foreign Remittance Amount (INR)</label>
                <span className="text-amber-800 font-bold">{formatLakhsCr(lrsCalc.totalRemittanceINR)}</span>
              </div>
              <div className="relative">
                <span className="absolute left-2.5 top-1 text-slate-400 font-medium">₹</span>
                <input
                  type="number"
                  value={lrsCalc.totalRemittanceINR}
                  onChange={e => setLrsCalc(prev => ({ ...prev, totalRemittanceINR: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded pl-7 pr-2.5 py-1 text-slate-900 text-xs font-medium focus:border-indigo-600 focus:outline-hidden"
                  step="50000"
                />
              </div>
            </div>

            {/* TCS Calculation Breakdown Card */}
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 mt-3 text-xs">
              <div className="flex justify-between py-0.5 border-b border-slate-200">
                <span className="text-slate-500">Statutory Exemption Threshold:</span>
                <span className="font-semibold text-emerald-800 font-mono">₹7,00,000</span>
              </div>

              <div className="flex justify-between py-0.5 border-b border-slate-200">
                <span className="text-slate-500">Excess Remittance Subject to TCS:</span>
                <span className="font-semibold text-slate-900 font-mono">{formatINR(excessAboveThreshold)}</span>
              </div>

              <div className="flex justify-between py-0.5 text-rose-700">
                <span>Applicable TCS Rate ({(tcsRate * 100).toFixed(0)}%):</span>
                <span className="font-bold font-mono">+{formatINR(tcsAmountINR)}</span>
              </div>

              <div className="flex justify-between py-1.5 border-t border-slate-200 text-amber-900 font-bold text-xs bg-amber-50 px-2 rounded">
                <span>Total Outflow Required at Bank:</span>
                <span>{formatINR(totalFundRequiredINR)}</span>
              </div>
            </div>

            {/* Pro-Tip on Claiming TCS Back */}
            <div className="p-3 rounded-lg bg-indigo-50/70 border border-indigo-200 space-y-1 text-[11px] text-slate-700">
              <span className="font-bold text-indigo-900 block flex items-center">
                <FileCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                How to Reclaim 20% TCS Without Waiting for ITR Refund:
              </span>
              <p>
                1. <strong>Form 12BB Declaration:</strong> Submit your TCS certificate to your employer's payroll team to reduce monthly salary TDS deductions.
              </p>
              <p>
                2. <strong>Advance Tax Offset:</strong> Adjust your quarterly advance tax installments by offsetting the exact TCS amount already deposited with the IT Department.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
