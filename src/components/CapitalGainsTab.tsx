import React, { useState, useMemo } from 'react';
import { 
  CapitalGainTransaction, 
  AssetCategory, 
  ScheduleFAItem 
} from '../types';
import { 
  calculateCapitalGains, 
  calculateAdvanceTax, 
  COST_INFLATION_INDEX_TABLE,
  getCII
} from '../utils/capitalGainsEngine';
import { 
  classifyITRForm, 
  generateSampleScheduleFAData 
} from '../utils/itrWizardEngine';
import { formatINR, formatLakhsCr } from '../utils/taxEngine';
import { 
  FileText, 
  Plus, 
  Trash2, 
  Sparkles, 
  CheckCircle, 
  AlertTriangle, 
  Info, 
  ShieldAlert, 
  Copy, 
  Check, 
  Calendar, 
  Globe, 
  Layers,
  ArrowRight,
  Calculator,
  ShieldCheck,
  Scale,
  Building,
  TrendingUp,
  Coins,
  DollarSign,
  Briefcase
} from 'lucide-react';

interface CapitalGainsTabProps {
  transactions: CapitalGainTransaction[];
  setTransactions: React.Dispatch<React.SetStateAction<CapitalGainTransaction[]>>;
  onAskCopilot: (query: string) => void;
}

export const CapitalGainsTab: React.FC<CapitalGainsTabProps> = ({
  transactions,
  setTransactions,
  onAskCopilot,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'calculator' | 'grandfathering_tool' | 'loss_setoff' | 'itr_wizard' | 'schedule_fa' | 'advance_tax'>('calculator');
  const [scheduleFAItems, setScheduleFAItems] = useState<ScheduleFAItem[]>(generateSampleScheduleFAData());
  const [copiedFA, setCopiedFA] = useState(false);

  // New Transaction Form State
  const [newTx, setNewTx] = useState<Partial<CapitalGainTransaction>>({
    assetName: 'Reliance Industries (Pre-2018 Grandfathered)',
    category: 'indian_listed_equity',
    buyDate: '2016-05-10',
    sellDate: '2024-10-15',
    buyPrice: 520,
    sellPrice: 2980,
    quantity: 100,
    transferExpenses: 350,
    isGrandfathered: true,
    fmvAsOnJan2018: 963,
    buyCIIYear: '2016-17',
    sellCIIYear: '2024-25',
    realEstateGrandfatherChoice: 'auto_best',
  });

  // Real Estate Standalone Sandbox State for Grandfathering Sub-tool
  const [sandboxRE, setSandboxRE] = useState({
    buyPrice: 5000000,
    sellPrice: 9000000,
    buyFY: '2017-18',
    sellFY: '2024-25',
    expenses: 150000,
  });

  // ITR Questionnaire State
  const [itrState, setItrState] = useState({
    annualIncome: 4500000,
    hasSalaryIncome: true,
    hasCapitalGains: true,
    hasForeignAssetsOrRSUs: true,
    hasBusinessIncome: false,
    hasFnOOrIntraday: false,
    hasCryptoVDA: false,
    housePropertyCount: 1,
    isDirectorInCompany: false,
    hasUnlistedShares: false,
    hasAgriculturalIncomeOver5k: false,
    isPresumptiveSection44AD_ADA: false,
  });

  // Calculations
  const capitalGainsSummary = useMemo(() => calculateCapitalGains(transactions, 0.30), [transactions]);
  const itrRecommendation = useMemo(() => classifyITRForm(itrState), [itrState]);
  const advanceTaxSchedule = useMemo(() => {
    return calculateAdvanceTax(
      capitalGainsSummary.totalCapitalGainsTax + 850000,
      750000,
      { q1: 15000, q2: 30000, q3: 35000, q4: 20000 }
    );
  }, [capitalGainsSummary]);

  const handleAddTransaction = () => {
    if (!newTx.assetName || !newTx.buyPrice || !newTx.sellPrice || !newTx.quantity) return;
    const tx: CapitalGainTransaction = {
      id: `cg-${Date.now()}`,
      assetName: newTx.assetName,
      category: newTx.category as AssetCategory,
      buyDate: newTx.buyDate || '2023-01-01',
      sellDate: newTx.sellDate || '2024-08-01',
      buyPrice: Number(newTx.buyPrice),
      sellPrice: Number(newTx.sellPrice),
      quantity: Number(newTx.quantity),
      transferExpenses: Number(newTx.transferExpenses || 0),
      isGrandfathered: newTx.isGrandfathered,
      fmvAsOnJan2018: newTx.fmvAsOnJan2018 ? Number(newTx.fmvAsOnJan2018) : undefined,
      buyCIIYear: newTx.buyCIIYear,
      sellCIIYear: newTx.sellCIIYear,
      realEstateGrandfatherChoice: newTx.realEstateGrandfatherChoice,
    };
    setTransactions(prev => [tx, ...prev]);
  };

  const handleDeleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleCopyScheduleFA = () => {
    const jsonStr = JSON.stringify(scheduleFAItems, null, 2);
    navigator.clipboard.writeText(jsonStr);
    setCopiedFA(true);
    setTimeout(() => setCopiedFA(false), 2000);
  };

  // Real estate sandbox math
  const ciiBuy = getCII(sandboxRE.buyFY);
  const ciiSell = getCII(sandboxRE.sellFY);
  const reIndexedCost = Math.round(sandboxRE.buyPrice * (ciiSell / ciiBuy));
  const reGainWithoutIndexation = Math.max(0, sandboxRE.sellPrice - sandboxRE.buyPrice - sandboxRE.expenses);
  const reTaxWithoutIndexation = Math.round(reGainWithoutIndexation * 0.125 * 1.04);
  const reGainWithIndexation = Math.max(0, sandboxRE.sellPrice - reIndexedCost - sandboxRE.expenses);
  const reTaxWithIndexation = Math.round(reGainWithIndexation * 0.20 * 1.04);

  return (
    <div className="space-y-4">
      {/* Sub-Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-1.5 rounded-lg border border-slate-200 shadow-2xs">
        <div className="flex items-center space-x-1 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveSubTab('calculator')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all cursor-pointer ${
              activeSubTab === 'calculator'
                ? 'bg-slate-900 text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Capital Gains Ledger (Budget 2024)
          </button>
          <button
            onClick={() => setActiveSubTab('grandfathering_tool')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all cursor-pointer ${
              activeSubTab === 'grandfathering_tool'
                ? 'bg-slate-900 text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Grandfathering & CII Indexation Sandbox
          </button>
          <button
            onClick={() => setActiveSubTab('loss_setoff')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all cursor-pointer ${
              activeSubTab === 'loss_setoff'
                ? 'bg-slate-900 text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Loss Set-Off & CFL Rules
          </button>
          <button
            onClick={() => setActiveSubTab('itr_wizard')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all cursor-pointer ${
              activeSubTab === 'itr_wizard'
                ? 'bg-slate-900 text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            ITR Form Classifier
          </button>
          <button
            onClick={() => setActiveSubTab('schedule_fa')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all cursor-pointer ${
              activeSubTab === 'schedule_fa'
                ? 'bg-slate-900 text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Schedule FA (US RSUs)
          </button>
          <button
            onClick={() => setActiveSubTab('advance_tax')}
            className={`px-3 py-1.5 rounded text-xs font-medium transition-all cursor-pointer ${
              activeSubTab === 'advance_tax'
                ? 'bg-slate-900 text-white shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            Advance Tax (234C)
          </button>
        </div>

        <button
          onClick={() => onAskCopilot('Explain Indian capital gains tax under Budget 2024: 12.5% LTCG, 20% STCG, Section 112A equity grandfathering (31 Jan 2018 FMV), and real estate grandfathered choice.')}
          className="text-xs text-indigo-700 hover:text-indigo-900 flex items-center space-x-1.5 px-2.5 py-1 rounded bg-indigo-50 border border-indigo-200 font-medium transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span>Ask Copilot on Budget 2024 Rules</span>
        </button>
      </div>

      {/* Sub-Tab 1: Capital Gains Calculator */}
      {activeSubTab === 'calculator' && (
        <div className="space-y-4">
          
          {/* Summary Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Short-Term Gains (STCG)</span>
              <div className="text-lg font-bold text-slate-900 mt-0.5">
                {formatINR(capitalGainsSummary.stcgTotal)}
              </div>
              <span className="text-[11px] text-rose-600 font-medium mt-0.5 block">
                Tax: {formatINR(capitalGainsSummary.stcgTax)} (20% flat/slab)
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Gross Long-Term Gains (LTCG)</span>
              <div className="text-lg font-bold text-slate-900 mt-0.5">
                {formatINR(capitalGainsSummary.ltcgTotal)}
              </div>
              <span className="text-[11px] text-emerald-600 font-medium mt-0.5 block">
                Sec 112A Exemption: {formatINR(capitalGainsSummary.ltcgExemptionApplied)}
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Taxable LTCG (Post Exemption)</span>
              <div className="text-lg font-bold text-amber-600 mt-0.5">
                {formatINR(capitalGainsSummary.ltcgTaxable)}
              </div>
              <span className="text-[11px] text-rose-600 font-medium mt-0.5 block">
                Tax: {formatINR(capitalGainsSummary.ltcgTax)} (12.5% / 20%)
              </span>
            </div>

            <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-2xs">
              <span className="text-xs font-medium text-slate-500">Loss Set-Off Applied (CFL)</span>
              <div className="text-lg font-bold text-slate-900 mt-0.5">
                {formatINR(capitalGainsSummary.lossSetOffSummary.stclSetOffAgainstSTCG + capitalGainsSummary.lossSetOffSummary.ltclSetOffAgainstLTCG + capitalGainsSummary.lossSetOffSummary.stclSetOffAgainstLTCG)}
              </div>
              <span className="text-[11px] text-emerald-700 font-medium mt-0.5 block">
                Carry-Fwd: {formatINR(capitalGainsSummary.lossSetOffSummary.unabsorbedSTCLCarryForward + capitalGainsSummary.lossSetOffSummary.unabsorbedLTCLCarryForward)}
              </span>
            </div>

            <div className="bg-indigo-50/70 p-3.5 rounded-lg border border-indigo-200 shadow-2xs">
              <span className="text-xs text-indigo-800 font-semibold">Total Capital Gains Tax Due</span>
              <div className="text-xl font-bold text-indigo-950 mt-0.5">
                {formatINR(capitalGainsSummary.totalCapitalGainsTax)}
              </div>
              <span className="text-[11px] text-indigo-600 font-medium mt-0.5 block">
                Effective Tax: {capitalGainsSummary.effectiveTaxRate.toFixed(1)}% (+ 4% Cess)
              </span>
            </div>
          </div>

          {/* Add Transaction Box */}
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <div className="flex items-center space-x-2">
                <Plus className="w-4 h-4 text-indigo-600" />
                <h3 className="font-semibold text-slate-900 text-xs">Add Asset Sale / Capital Gain Transaction</h3>
              </div>
              <span className="text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 font-medium">
                Compliant with Budget 2024-25 Rules & CII Indexation
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Asset Name / Ticker</label>
                <input
                  type="text"
                  value={newTx.assetName}
                  onChange={e => setNewTx(prev => ({ ...prev, assetName: e.target.value }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                  placeholder="e.g. Infosys, Whitefield Villa"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Asset Category</label>
                <select
                  value={newTx.category}
                  onChange={e => setNewTx(prev => ({ ...prev, category: e.target.value as AssetCategory }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                >
                  <option value="indian_listed_equity">Indian Listed Equity (NSE/BSE) - 12m (12.5% / 20%)</option>
                  <option value="equity_mutual_fund">Equity Mutual Fund - 12m (12.5% / 20%)</option>
                  <option value="us_equity_rsu">US Tech RSUs / Foreign Equities - 24m (12.5% / Slab)</option>
                  <option value="real_estate">Real Estate (Land/Property) - 24m (12.5% or 20% CII)</option>
                  <option value="debt_mutual_fund">Debt Mutual Fund (Sec 50AA - STCG at Slab)</option>
                  <option value="sovereign_gold_bond">Sovereign Gold Bond (8-Yr Maturity Tax-Free)</option>
                  <option value="gold_etf_physical">Gold ETF / Physical Gold - 24m (12.5% / Slab)</option>
                  <option value="unlisted_shares">Unlisted Shares - 24m (12.5% / Slab)</option>
                  <option value="crypto_vda">Virtual Digital Asset / Crypto (Sec 115BBH 30%)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Buy / Vesting Date</label>
                <input
                  type="date"
                  value={newTx.buyDate}
                  onChange={e => setNewTx(prev => ({ ...prev, buyDate: e.target.value }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Sell Date</label>
                <input
                  type="date"
                  value={newTx.sellDate}
                  onChange={e => setNewTx(prev => ({ ...prev, sellDate: e.target.value }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Buy Price per Unit (₹)</label>
                <input
                  type="number"
                  value={newTx.buyPrice}
                  onChange={e => setNewTx(prev => ({ ...prev, buyPrice: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Sell Price per Unit (₹)</label>
                <input
                  type="number"
                  value={newTx.sellPrice}
                  onChange={e => setNewTx(prev => ({ ...prev, sellPrice: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Quantity</label>
                <input
                  type="number"
                  value={newTx.quantity}
                  onChange={e => setNewTx(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-700 mb-1">Transfer Expenses (₹)</label>
                <input
                  type="number"
                  value={newTx.transferExpenses}
                  onChange={e => setNewTx(prev => ({ ...prev, transferExpenses: Number(e.target.value) }))}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 focus:border-indigo-600 focus:outline-hidden"
                />
              </div>
            </div>

            {/* Grandfathering and CII Inputs Panel (Conditional) */}
            <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs space-y-2">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="grandfatheringCheck"
                  checked={newTx.isGrandfathered || false}
                  onChange={e => setNewTx(prev => ({ ...prev, isGrandfathered: e.target.checked }))}
                  className="w-4 h-4 text-indigo-600 rounded bg-white border-slate-300 cursor-pointer"
                />
                <label htmlFor="grandfatheringCheck" className="font-semibold text-slate-800 cursor-pointer">
                  Apply Grandfathering / CII Indexation Benefit
                </label>
                <span className="text-[10px] text-slate-500">
                  (Equity pre-Jan 2018 Section 112A OR Real Estate pre-July 2024)
                </span>
              </div>

              {newTx.isGrandfathered && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                  {(newTx.category === 'indian_listed_equity' || newTx.category === 'equity_mutual_fund') && (
                    <div>
                      <label className="block text-[11px] font-medium text-slate-700 mb-1">
                        FMV as on 31 Jan 2018 (₹/unit):
                      </label>
                      <input
                        type="number"
                        value={newTx.fmvAsOnJan2018 || ''}
                        onChange={e => setNewTx(prev => ({ ...prev, fmvAsOnJan2018: Number(e.target.value) }))}
                        placeholder="Highest price on 31-Jan-2018"
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900"
                      />
                      <span className="text-[10px] text-slate-400">Step 1: min(FMV, Sale); Step 2: max(Cost, Step 1)</span>
                    </div>
                  )}

                  {newTx.category === 'real_estate' && (
                    <>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          Purchase Financial Year (Buy CII):
                        </label>
                        <select
                          value={newTx.buyCIIYear || '2018-19'}
                          onChange={e => setNewTx(prev => ({ ...prev, buyCIIYear: e.target.value }))}
                          className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900"
                        >
                          {Object.keys(COST_INFLATION_INDEX_TABLE).map(fy => (
                            <option key={fy} value={fy}>{fy} (CII: {COST_INFLATION_INDEX_TABLE[fy]})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-medium text-slate-700 mb-1">
                          Sale Financial Year (Sell CII):
                        </label>
                        <select
                          value={newTx.sellCIIYear || '2024-25'}
                          onChange={e => setNewTx(prev => ({ ...prev, sellCIIYear: e.target.value }))}
                          className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900"
                        >
                          {Object.keys(COST_INFLATION_INDEX_TABLE).map(fy => (
                            <option key={fy} value={fy}>{fy} (CII: {COST_INFLATION_INDEX_TABLE[fy]})</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleAddTransaction}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-1.5 px-4 rounded text-xs flex items-center space-x-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Calculate & Add to Ledger</span>
              </button>
            </div>
          </div>

          {/* Transactions Ledger Table */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-2xs">
            <div className="px-4 py-2.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/60">
              <h3 className="font-semibold text-slate-800 text-xs">Capital Gains Schedule CG Ledger</h3>
              <span className="text-xs text-slate-500 font-medium">{transactions.length} Transactions</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3">Asset Details</th>
                    <th className="py-2 px-2.5">Holding</th>
                    <th className="py-2 px-2.5">Classification</th>
                    <th className="py-2 px-2.5">Effective Cost</th>
                    <th className="py-2 px-2.5">Gross Gain / (Loss)</th>
                    <th className="py-2 px-2.5">Tax Rate</th>
                    <th className="py-2 px-2.5">Tax Payable</th>
                    <th className="py-2 px-2.5">Grandfathering / Tax Rule</th>
                    <th className="py-2 px-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {capitalGainsSummary.details.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-slate-900">{item.assetName}</div>
                        <div className="text-[10px] text-slate-500 capitalize">{item.category.replace(/_/g, ' ')}</div>
                      </td>
                      <td className="py-2.5 px-2.5">
                        <span className="font-mono text-slate-600">{item.holdingMonths} mos</span>
                      </td>
                      <td className="py-2.5 px-2.5">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          item.gainType === 'LTCG' 
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {item.gainType}
                        </span>
                      </td>
                      <td className="py-2.5 px-2.5 font-mono text-slate-700">
                        {formatINR(item.effectiveCost)}
                      </td>
                      <td className={`py-2.5 px-2.5 font-semibold font-mono ${item.grossGain >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                        {formatINR(item.grossGain)}
                      </td>
                      <td className="py-2.5 px-2.5">
                        <span className="font-medium text-slate-600">{item.taxRate}%</span>
                      </td>
                      <td className="py-2.5 px-2.5 font-bold font-mono text-rose-600">
                        {formatINR(item.taxPayable)}
                      </td>
                      <td className="py-2.5 px-2.5 text-[11px] text-slate-500 max-w-sm">
                        {item.grandfatheringNote ? (
                          <span className="text-indigo-700 font-medium block">{item.grandfatheringNote}</span>
                        ) : null}
                        <span>{item.specialRules}</span>
                      </td>
                      <td className="py-2.5 px-2.5 text-right">
                        <button
                          onClick={() => handleDeleteTransaction(item.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 transition-colors cursor-pointer rounded hover:bg-rose-50"
                          title="Delete transaction"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* Sub-Tab 2: Grandfathering & CII Indexation Sandbox */}
      {activeSubTab === 'grandfathering_tool' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Left: Real Estate Budget 2024 Grandfathering Simulator */}
          <div className="lg:col-span-7 bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-4">
            <div className="border-b border-slate-200 pb-2.5">
              <div className="flex items-center space-x-2">
                <Building className="w-4 h-4 text-indigo-600" />
                <h3 className="font-semibold text-slate-900 text-sm">
                  Real Estate Budget 2024 Grandfathering Comparator
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                For properties bought <strong>before 23 July 2024</strong>, Indian resident individuals/HUFs can choose the lower tax between <strong>12.5% without indexation</strong> vs <strong>20% with CII indexation</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 font-medium mb-1">Purchase Price (₹):</label>
                <input
                  type="number"
                  value={sandboxRE.buyPrice}
                  onChange={e => setSandboxRE(prev => ({ ...prev, buyPrice: Number(e.target.value) }))}
                  className="w-full border border-slate-300 rounded px-2.5 py-1 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Sale Consideration (₹):</label>
                <input
                  type="number"
                  value={sandboxRE.sellPrice}
                  onChange={e => setSandboxRE(prev => ({ ...prev, sellPrice: Number(e.target.value) }))}
                  className="w-full border border-slate-300 rounded px-2.5 py-1 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Buy Financial Year (CII):</label>
                <select
                  value={sandboxRE.buyFY}
                  onChange={e => setSandboxRE(prev => ({ ...prev, buyFY: e.target.value }))}
                  className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs"
                >
                  {Object.keys(COST_INFLATION_INDEX_TABLE).map(fy => (
                    <option key={fy} value={fy}>{fy} (CII: {COST_INFLATION_INDEX_TABLE[fy]})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-medium mb-1">Sale Financial Year (CII):</label>
                <select
                  value={sandboxRE.sellFY}
                  onChange={e => setSandboxRE(prev => ({ ...prev, sellFY: e.target.value }))}
                  className="w-full border border-slate-300 rounded px-2.5 py-1 text-xs"
                >
                  {Object.keys(COST_INFLATION_INDEX_TABLE).map(fy => (
                    <option key={fy} value={fy}>{fy} (CII: {COST_INFLATION_INDEX_TABLE[fy]})</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Side-by-Side Comparison Outcome */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div className={`p-3 rounded-lg border ${reTaxWithoutIndexation <= reTaxWithIndexation ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-400' : 'bg-slate-50 border-slate-200'} space-y-1.5 text-xs`}>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Option A: Flat 12.5%</span>
                  {reTaxWithoutIndexation <= reTaxWithIndexation && (
                    <span className="bg-emerald-600 text-white text-[9px] px-1.5 py-0.5 rounded font-semibold">RECOMMENDED</span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500">Without Indexation Benefit</div>
                <div className="text-base font-bold font-mono text-slate-900 mt-1">
                  Tax: {formatINR(reTaxWithoutIndexation)}
                </div>
                <div className="text-[11px] text-slate-600">
                  Taxable Gain: {formatINR(reGainWithoutIndexation)}
                </div>
              </div>

              <div className={`p-3 rounded-lg border ${reTaxWithIndexation < reTaxWithoutIndexation ? 'bg-emerald-50/50 border-emerald-300 ring-1 ring-emerald-400' : 'bg-slate-50 border-slate-200'} space-y-1.5 text-xs`}>
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Option B: 20% with CII Indexation</span>
                  {reTaxWithIndexation < reTaxWithoutIndexation && (
                    <span className="bg-emerald-600 text-white text-[9px] px-1.5 py-0.5 rounded font-semibold">RECOMMENDED</span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500">Indexed Cost: {formatINR(reIndexedCost)}</div>
                <div className="text-base font-bold font-mono text-slate-900 mt-1">
                  Tax: {formatINR(reTaxWithIndexation)}
                </div>
                <div className="text-[11px] text-slate-600">
                  Indexed Gain: {formatINR(reGainWithIndexation)}
                </div>
              </div>
            </div>

            <div className="p-3 bg-indigo-50 border border-indigo-200 rounded text-xs text-indigo-900">
              <strong>Grandfathering Advantage:</strong> Choosing the optimal tax method saves you <strong>{formatINR(Math.abs(reTaxWithoutIndexation - reTaxWithIndexation))}</strong> in direct taxes.
            </div>
          </div>

          {/* Right: Section 112A Equity Grandfathering Rules */}
          <div className="lg:col-span-5 bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-3.5 text-xs">
            <div className="flex items-center space-x-2 text-indigo-700">
              <ShieldCheck className="w-4 h-4" />
              <span className="font-bold uppercase tracking-wider text-xs">Section 112A Equity Grandfathering Rules</span>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-slate-700 leading-relaxed">
              <div className="font-semibold text-slate-900">How Section 112A Protects Pre-Feb 2018 Gains:</div>
              <p>For listed shares or equity mutual funds acquired <strong>on or before 31 January 2018</strong>, all unrealized capital gains up to 31 Jan 2018 are completely tax-exempt.</p>
              
              <div className="bg-white p-2.5 rounded border border-slate-200 font-mono text-[11px] space-y-1">
                <div><strong>Step 1:</strong> A = Min(FMV as on 31-Jan-2018, Sale Consideration)</div>
                <div><strong>Step 2:</strong> Deemed Cost = Max(Actual Purchase Cost, A)</div>
                <div><strong>Step 3:</strong> Taxable LTCG = Sale Price - Deemed Cost</div>
              </div>
            </div>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-900 space-y-1">
              <div className="font-bold flex items-center">
                <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />
                Asset Holding Thresholds Post-Budget 2024:
              </div>
              <ul className="space-y-1 text-[11px] list-disc list-inside">
                <li><strong>Listed Equity & Equity MFs:</strong> 12 Months (12.5% LTCG / 20% STCG)</li>
                <li><strong>Unlisted Shares & Foreign Stocks:</strong> 24 Months (12.5% LTCG / Slab STCG)</li>
                <li><strong>Real Estate (Immovable):</strong> 24 Months (12.5% LTCG / Slab STCG)</li>
                <li><strong>Debt Mutual Funds (Sec 50AA):</strong> Always STCG at Slab rates</li>
              </ul>
            </div>
          </div>

        </div>
      )}

      {/* Sub-Tab 3: Loss Set-Off & CFL Rules */}
      {activeSubTab === 'loss_setoff' && (
        <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">
                Schedule CFL: Capital Loss Set-Off & 8-Year Carry Forward Engine
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Indian Income Tax Act rules for setting off short-term and long-term capital losses against capital gains.
              </p>
            </div>
            <button
              onClick={() => onAskCopilot('Explain the capital loss set-off rules in Indian tax law: STCL vs LTCL set-off and carry forward rules.')}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium flex items-center cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 mr-1" />
              Ask Copilot
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Total Short-Term Losses (STCL):</span>
              <span className="font-mono font-bold text-rose-600 text-sm">{formatINR(capitalGainsSummary.lossSetOffSummary.stclIncurred)}</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Total Long-Term Losses (LTCL):</span>
              <span className="font-mono font-bold text-rose-600 text-sm">{formatINR(capitalGainsSummary.lossSetOffSummary.ltclIncurred)}</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Unabsorbed STCL Carry Forward:</span>
              <span className="font-mono font-bold text-slate-800 text-sm">{formatINR(capitalGainsSummary.lossSetOffSummary.unabsorbedSTCLCarryForward)}</span>
            </div>

            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="text-slate-500 block text-[11px]">Unabsorbed LTCL Carry Forward:</span>
              <span className="font-mono font-bold text-slate-800 text-sm">{formatINR(capitalGainsSummary.lossSetOffSummary.unabsorbedLTCLCarryForward)}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-indigo-50/60 border border-indigo-200 rounded space-y-1.5">
              <span className="font-bold text-indigo-900 block">1. Short-Term Capital Loss (STCL) Rules:</span>
              <p className="text-slate-700 leading-relaxed">
                STCL can be set off against <strong>both STCG and LTCG</strong> in the same assessment year. Unabsorbed STCL can be carried forward for <strong>up to 8 consecutive assessment years</strong> and set off against future STCG/LTCG.
              </p>
            </div>

            <div className="p-3 bg-purple-50/60 border border-purple-200 rounded space-y-1.5">
              <span className="font-bold text-purple-900 block">2. Long-Term Capital Loss (LTCL) Rules:</span>
              <p className="text-slate-700 leading-relaxed">
                LTCL can <strong>ONLY be set off against LTCG</strong> (cannot be set off against STCG). Unabsorbed LTCL can be carried forward for <strong>8 consecutive assessment years</strong> to offset future LTCG.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 4: ITR Form Classifier */}
      {activeSubTab === 'itr_wizard' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          
          {/* Left: Questionnaire */}
          <div className="lg:col-span-6 bg-white p-4 rounded-lg border border-slate-200 shadow-2xs space-y-3">
            <div className="border-b border-slate-200 pb-2.5">
              <h3 className="font-semibold text-slate-900 text-sm">ITR Form Decision Tree (AY 2025-26)</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Answer the questionnaire to determine whether you need ITR-1, ITR-2, ITR-3, or ITR-4.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 cursor-pointer">
                <div>
                  <span className="font-medium text-slate-800 block">Total Annual Gross Income</span>
                  <span className="text-[10px] text-slate-500">Above ₹50L triggers mandatory Schedule AL</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-amber-700">{formatLakhsCr(itrState.annualIncome)}</span>
                </div>
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 cursor-pointer">
                <div>
                  <span className="font-medium text-slate-800 block">Capital Gains from Stocks / Mutual Funds / Property</span>
                  <span className="text-[10px] text-slate-500">Triggers Schedule CG (Mandatory ITR-2 or ITR-3)</span>
                </div>
                <input
                  type="checkbox"
                  checked={itrState.hasCapitalGains}
                  onChange={e => setItrState(prev => ({ ...prev, hasCapitalGains: e.target.checked }))}
                  className="w-4 h-4 text-indigo-600 rounded bg-white border-slate-300"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 cursor-pointer">
                <div>
                  <span className="font-medium text-slate-800 block">Foreign Assets / US RSUs / ESPP (Google, MSFT, Meta)</span>
                  <span className="text-[10px] text-rose-600 font-medium">Strictly requires ITR-2 & Schedule FA (Black Money Act)</span>
                </div>
                <input
                  type="checkbox"
                  checked={itrState.hasForeignAssetsOrRSUs}
                  onChange={e => setItrState(prev => ({ ...prev, hasForeignAssetsOrRSUs: e.target.checked }))}
                  className="w-4 h-4 text-indigo-600 rounded bg-white border-slate-300"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 cursor-pointer">
                <div>
                  <span className="font-medium text-slate-800 block">F&O Derivatives Trading / Intra-day Trading / Crypto VDA</span>
                  <span className="text-[10px] text-slate-500">Business income under Section 43(5) &rarr; Strictly requires ITR-3</span>
                </div>
                <input
                  type="checkbox"
                  checked={itrState.hasFnOOrIntraday}
                  onChange={e => setItrState(prev => ({ ...prev, hasFnOOrIntraday: e.target.checked }))}
                  className="w-4 h-4 text-indigo-600 rounded bg-white border-slate-300"
                />
              </label>

              <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-slate-300 cursor-pointer">
                <div>
                  <span className="font-medium text-slate-800 block">Director in a Company OR Holding Unlisted Shares</span>
                  <span className="text-[10px] text-slate-500">Disqualifies from filing ITR-1 Sahaj</span>
                </div>
                <input
                  type="checkbox"
                  checked={itrState.isDirectorInCompany}
                  onChange={e => setItrState(prev => ({ ...prev, isDirectorInCompany: e.target.checked }))}
                  className="w-4 h-4 text-indigo-600 rounded bg-white border-slate-300"
                />
              </label>
            </div>
          </div>

          {/* Right: Recommendation Card */}
          <div className="lg:col-span-6 bg-white p-4 rounded-lg border border-indigo-200 shadow-2xs space-y-3.5">
            <div className="flex items-center space-x-2 text-indigo-700">
              <FileText className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wider font-bold">Recommended ITR Form</span>
            </div>

            <div className="p-3.5 rounded-lg bg-indigo-50/60 border border-indigo-100">
              <div className="text-2xl font-bold text-slate-900">{itrRecommendation.form}</div>
              <div className="text-xs font-semibold text-indigo-800 mt-0.5">{itrRecommendation.title}</div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{itrRecommendation.description}</p>
            </div>

            {/* Reasons List */}
            <div>
              <span className="text-xs font-semibold text-slate-800 block mb-1.5">Legal Reasons for this Classification:</span>
              <ul className="space-y-1.5">
                {itrRecommendation.reasons.map((r, idx) => (
                  <li key={idx} className="flex items-start text-xs text-slate-700">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-600 mr-2 flex-shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Mandatory Schedules */}
            <div className="pt-2.5 border-t border-slate-200">
              <span className="text-xs font-semibold text-slate-800 block mb-1.5">Mandatory Schedules to Fill:</span>
              <div className="flex flex-wrap gap-1">
                {itrRecommendation.mandatorySchedules.map((s, idx) => (
                  <span key={idx} className="text-[11px] bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded font-mono">
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Warning Box */}
            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>
                <strong>Compliance Note:</strong> Non-disclosure of foreign assets (such as US RSUs) in Schedule FA can attract a statutory penalty of ₹10 Lakhs under Section 43 of the Black Money Act.
              </span>
            </div>
          </div>

        </div>
      )}

      {/* Sub-Tab 5: Schedule FA Generator */}
      {activeSubTab === 'schedule_fa' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-2xs">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-slate-200">
              <div>
                <div className="flex items-center space-x-2">
                  <Globe className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-semibold text-slate-900 text-sm">Schedule FA (Table A3 - Foreign Equity & RSUs)</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1 max-w-2xl">
                  Mandatory reporting in ITR-2 for Indian residents holding US tech company stocks (Alphabet, Microsoft, Meta, Amazon, Apple) or US Brokerage accounts. Reports on <strong>Calendar Year (Jan 1 to Dec 31)</strong> basis.
                </p>
              </div>

              <button
                onClick={handleCopyScheduleFA}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded text-xs font-medium flex items-center space-x-1.5 transition-colors cursor-pointer shadow-xs"
              >
                {copiedFA ? <Check className="w-3.5 h-3.5 text-emerald-200" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedFA ? 'Copied to Clipboard!' : 'Copy Schedule FA JSON'}</span>
              </button>
            </div>

            {/* Schedule FA Table Preview */}
            <div className="overflow-x-auto mt-3">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-2.5">Country & Entity</th>
                    <th className="py-2 px-2.5">Nature of Holding</th>
                    <th className="py-2 px-2.5">Initial Cost (INR)</th>
                    <th className="py-2 px-2.5">Peak Value (INR)</th>
                    <th className="py-2 px-2.5">Closing Value Dec 31 (INR)</th>
                    <th className="py-2 px-2.5">Gross Dividend (INR)</th>
                    <th className="py-2 px-2.5">US Tax Withheld (25%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {scheduleFAItems.map(item => (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="py-2 px-2.5">
                        <div className="font-semibold text-slate-900">{item.entityName}</div>
                        <div className="text-[10px] text-slate-500">{item.countryName} (Code {item.countryCode})</div>
                      </td>
                      <td className="py-2 px-2.5 text-slate-600">
                        {item.natureOfEntity}
                      </td>
                      <td className="py-2 px-2.5 font-mono">
                        {formatINR(item.initialValueInvestedINR)}
                      </td>
                      <td className="py-2 px-2.5 font-mono font-semibold text-amber-700">
                        {formatINR(item.peakValueDuringPeriodINR)}
                      </td>
                      <td className="py-2 px-2.5 font-mono font-semibold text-emerald-700">
                        {formatINR(item.closingValueAsOfDec31INR)}
                      </td>
                      <td className="py-2 px-2.5 font-mono text-slate-700">
                        {formatINR(item.grossIncomeDerivedINR)}
                      </td>
                      <td className="py-2 px-2.5 font-mono text-rose-600">
                        {formatINR(item.taxesPaidInForeignCountryINR)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* DTAA Form 67 Guidance Banner */}
            <div className="mt-3.5 p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 text-xs">
              <div>
                <span className="font-bold text-slate-800 block">Form 67 & DTAA Section 90 Relief:</span>
                <span className="text-slate-500">
                  File Form 67 on the Income Tax Portal before submitting your ITR-2 to claim tax credit for the 25% US Withholding Tax deducted on your dividends.
                </span>
              </div>
              <button
                onClick={() => onAskCopilot('Explain step-by-step how to fill Schedule FA Table A3 for Google Alphabet RSUs and how to file Form 67 for US dividend tax credit.')}
                className="whitespace-nowrap px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 font-medium transition-colors cursor-pointer"
              >
                Ask Copilot for Form 67 Steps
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 6: Advance Tax Schedule */}
      {activeSubTab === 'advance_tax' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-lg border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 mb-3">
              <div>
                <h3 className="font-semibold text-slate-900 text-sm">Advance Tax Installment Schedule & 234C Penalty Estimator</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Section 208 mandates payment of advance tax in 4 installments if net annual tax liability after TDS exceeds ₹10,000.
                </p>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded font-medium">
                Section 208 & 234C
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {advanceTaxSchedule.map((item, idx) => (
                <div key={idx} className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex justify-between items-center pb-1 border-b border-slate-200">
                    <span className="font-bold text-slate-900">{item.quarter}</span>
                    <span className="text-[10px] bg-white text-slate-600 px-1.5 py-0.5 rounded border border-slate-200 font-mono">
                      Due: {item.dueDate}
                    </span>
                  </div>

                  <div className="space-y-1 pt-0.5">
                    <div className="flex justify-between text-slate-600">
                      <span>Cumulative ({item.percentageCumulative}%):</span>
                      <span className="text-slate-900 font-semibold">{formatINR(item.expectedTaxDue)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Amount Paid:</span>
                      <span className="text-emerald-700 font-semibold">{formatINR(item.paidAmount)}</span>
                    </div>
                    {item.shortfall > 0 && (
                      <div className="flex justify-between text-rose-600">
                        <span>Shortfall:</span>
                        <span className="font-semibold">{formatINR(item.shortfall)}</span>
                      </div>
                    )}
                    {item.interest234C > 0 && (
                      <div className="flex justify-between text-amber-800 border-t border-slate-200 pt-1">
                        <span>Interest u/s 234C:</span>
                        <span className="font-bold">{formatINR(item.interest234C)}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
