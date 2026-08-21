import React, { useState } from 'react';
import { Header } from './components/Header';
import { TaxCalculatorTab } from './components/TaxCalculatorTab';
import { TaxSavingAdvisoryTab } from './components/TaxSavingAdvisoryTab';
import { CapitalGainsTab } from './components/CapitalGainsTab';
import { WealthPlannerTab } from './components/WealthPlannerTab';
import { StockEvaluatorTab } from './components/StockEvaluatorTab';
import { ForexRemittanceTab } from './components/ForexRemittanceTab';
import { MarketNewsTab } from './components/MarketNewsTab';
import { AICopilotDrawer } from './components/AICopilotDrawer';
import { DisclaimerModal } from './components/DisclaimerModal';
import { SalaryBreakdown, TaxDeductions, CapitalGainTransaction } from './types';
import { SAMPLE_CAPITAL_GAINS_TRANSACTIONS } from './utils/financialData';
import { ShieldCheck, Sparkles, HelpCircle } from 'lucide-react';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('tax');
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);
  const [isDisclaimerOpen, setIsDisclaimerOpen] = useState<boolean>(false);
  const [copilotQuery, setCopilotQuery] = useState<string>('');

  // Global Salary State
  const [salary, setSalary] = useState<SalaryBreakdown>({
    ctcAnnual: 4500000, // ₹45 Lakhs Tech SDE-2
    basicSalary: 1800000, // 40%
    hraReceived: 900000,
    specialAllowance: 1300000,
    rentPaidAnnual: 420000, // ₹35,000/mo in Bangalore
    isMetroCity: true,
    employerPF: 216000,
    employeePF: 216000,
    professionalTax: 2400,
    variablePayOrBonus: 284000,
  });

  // Global Deductions State
  const [deductions, setDeductions] = useState<TaxDeductions>({
    section80C: 150000,
    section80CCD_1B: 50000, // NPS self
    section80CCD_2: 120000, // Employer NPS
    section80D_Self: 25000,
    section80D_Parents: 50000,
    section24b_HomeLoan: 200000,
    section80E_EducationLoan: 0,
    section80TTA: 10000,
    section80G: 0,
  });

  // Capital Gains Transactions State
  const [transactions, setTransactions] = useState<CapitalGainTransaction[]>(SAMPLE_CAPITAL_GAINS_TRANSACTIONS);

  // Apply Quick Profiles
  const handleApplyPersona = (type: 'sde_45' | 'lead_75' | 'mid_25') => {
    if (type === 'sde_45') {
      setSalary({
        ctcAnnual: 4500000,
        basicSalary: 1800000,
        hraReceived: 900000,
        specialAllowance: 1300000,
        rentPaidAnnual: 420000,
        isMetroCity: true,
        employerPF: 216000,
        employeePF: 216000,
        professionalTax: 2400,
        variablePayOrBonus: 284000,
      });
      setDeductions({
        section80C: 150000,
        section80CCD_1B: 50000,
        section80CCD_2: 120000,
        section80D_Self: 25000,
        section80D_Parents: 50000,
        section24b_HomeLoan: 0,
        section80E_EducationLoan: 0,
        section80TTA: 10000,
        section80G: 0,
      });
    } else if (type === 'lead_75') {
      setSalary({
        ctcAnnual: 7500000,
        basicSalary: 3000000,
        hraReceived: 1500000,
        specialAllowance: 2200000,
        rentPaidAnnual: 600000,
        isMetroCity: true,
        employerPF: 360000,
        employeePF: 360000,
        professionalTax: 2400,
        variablePayOrBonus: 440000,
      });
      setDeductions({
        section80C: 150000,
        section80CCD_1B: 50000,
        section80CCD_2: 300000,
        section80D_Self: 25000,
        section80D_Parents: 50000,
        section24b_HomeLoan: 200000,
        section80E_EducationLoan: 0,
        section80TTA: 10000,
        section80G: 25000,
      });
    } else if (type === 'mid_25') {
      setSalary({
        ctcAnnual: 2500000,
        basicSalary: 1000000,
        hraReceived: 500000,
        specialAllowance: 760000,
        rentPaidAnnual: 300000,
        isMetroCity: true,
        employerPF: 120000,
        employeePF: 120000,
        professionalTax: 2400,
        variablePayOrBonus: 120000,
      });
      setDeductions({
        section80C: 150000,
        section80CCD_1B: 50000,
        section80CCD_2: 0,
        section80D_Self: 25000,
        section80D_Parents: 25000,
        section24b_HomeLoan: 200000,
        section80E_EducationLoan: 0,
        section80TTA: 10000,
        section80G: 0,
      });
    }
  };

  const handleAskCopilot = (query: string) => {
    setCopilotQuery(query);
    setIsCopilotOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* App Header & Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCopilot={() => {
          setCopilotQuery('');
          setIsCopilotOpen(true);
        }}
        onOpenDisclaimer={() => setIsDisclaimerOpen(true)}
        onApplyPersona={handleApplyPersona}
      />

      {/* Main Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5">
        {activeTab === 'tax' && (
          <TaxCalculatorTab
            salary={salary}
            setSalary={setSalary}
            deductions={deductions}
            setDeductions={setDeductions}
            onAskCopilot={handleAskCopilot}
          />
        )}

        {activeTab === 'tax_saving' && (
          <TaxSavingAdvisoryTab
            salary={salary}
            deductions={deductions}
            onAskCopilot={handleAskCopilot}
          />
        )}

        {activeTab === 'capital_gains' && (
          <CapitalGainsTab
            transactions={transactions}
            setTransactions={setTransactions}
            onAskCopilot={handleAskCopilot}
          />
        )}

        {activeTab === 'wealth' && (
          <WealthPlannerTab onAskCopilot={handleAskCopilot} />
        )}

        {activeTab === 'stocks' && (
          <StockEvaluatorTab onAskCopilot={handleAskCopilot} />
        )}

        {activeTab === 'forex' && (
          <ForexRemittanceTab onAskCopilot={handleAskCopilot} />
        )}

        {activeTab === 'news' && (
          <MarketNewsTab onAskCopilot={handleAskCopilot} />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-3.5 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="font-bold text-slate-800">FIN-ARCH INDIA</span>
            <span>•</span>
            <span className="text-slate-500">High Density Executive Advisory & Tax Computation Engine</span>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setIsDisclaimerOpen(true)}
              className="hover:text-slate-800 transition-colors underline underline-offset-2 cursor-pointer font-medium"
            >
              SEBI / Tax Disclaimer
            </button>
            <span>•</span>
            <span className="text-slate-400 font-mono text-[11px]">Budget 2024-25 / FY 2025-26</span>
          </div>
        </div>
      </footer>

      {/* AI Copilot Drawer */}
      <AICopilotDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        initialQuery={copilotQuery}
        userContext={{
          salary: salary.ctcAnnual,
          recommendedRegime: 'New Regime (Sec 115BAC)',
          hasRSUs: true,
        }}
      />

      {/* Regulatory Disclaimer Modal */}
      <DisclaimerModal
        isOpen={isDisclaimerOpen}
        onClose={() => setIsDisclaimerOpen(false)}
      />
    </div>
  );
}

export default App;
