import React from 'react';
import { X, ShieldAlert, CheckCircle, Scale, AlertTriangle } from 'lucide-react';

interface DisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DisclaimerModal: React.FC<DisclaimerModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full p-5 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded bg-amber-100 text-amber-800">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Regulatory, SEBI & Tax Disclaimer</h3>
              <p className="text-xs text-slate-500">Compliance & Educational Disclosures</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-2.5 text-xs text-slate-600 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <span className="font-bold text-slate-900 block flex items-center text-amber-800">
              <Scale className="w-3.5 h-3.5 mr-1.5" />
              1. Not a SEBI Registered Investment Advisor (RIA):
            </span>
            <p>
              FinCraft India is an intelligent quantitative software tool designed for computational analysis, tax projection, and personal financial modeling. It does not constitute formal investment advice, portfolio management services, or securities recommendations under SEBI (Investment Advisers) Regulations, 2013.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <span className="font-bold text-slate-900 block flex items-center text-indigo-800">
              <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
              2. Indian Income Tax Act & Budget 2024 Compliance:
            </span>
            <p>
              Tax calculations are based on the provisions of the Income Tax Act, 1961, including amendments from Finance (No. 2) Act, 2024 (Budget 2024) regarding Section 115BAC slabs, Section 112A (12.5% LTCG), Section 111A (20% STCG), Section 50AA, and Schedule FA disclosures. Tax laws are subject to dynamic circulars by the Central Board of Direct Taxes (CBDT). Users should consult a qualified Chartered Accountant (CA) for official ITR filing.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
            <span className="font-bold text-slate-900 block flex items-center text-rose-800">
              <AlertTriangle className="w-3.5 h-3.5 mr-1.5" />
              3. Foreign Assets & Black Money Act:
            </span>
            <p>
              Schedule FA reporting guidelines provided in this application follow Table A3 requirements for foreign equities and RSUs. Omission or improper filing in Schedule FA can attract statutory penalties under the Black Money (Undisclosed Foreign Income and Assets) and Imposition of Tax Act, 2015.
            </p>
          </div>
        </div>

        {/* Footer Button */}
        <div className="pt-2.5 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors cursor-pointer shadow-xs"
          >
            I Understand & Acknowledge
          </button>
        </div>

      </div>
    </div>
  );
};
