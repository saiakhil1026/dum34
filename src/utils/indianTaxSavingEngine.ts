import { 
  TaxSavingInstrument, 
  TaxOptimizationStrategy, 
  WealthProfile, 
  SalaryBreakdown,
  TaxDeductions 
} from '../types';

export const INDIAN_TAX_SAVING_INSTRUMENTS: TaxSavingInstrument[] = [
  {
    id: 'elss',
    name: 'Equity Linked Savings Scheme (ELSS Mutual Funds)',
    category: 'ELSS',
    section: 'Section 80C',
    lockInPeriod: '3 Years (Shortest in Section 80C)',
    taxTreatment: 'EET',
    expectedReturnRate: 13.5, // 12% - 15% historical CAGR
    riskLevel: 'High',
    maxAnnualDeduction: 150000,
    eligibleUnderNewRegime: false,
    taxSavingsOldRegime30: 46800, // ₹1,50,000 * 31.2% (30% slab + 4% cess)
    taxSavingsNewRegime: 0,
    description: 'Diversified equity mutual funds with a statutory 3-year lock-in period. Delivers high long-term wealth compounding potential through Indian equity markets while saving tax under Section 80C.',
    keyBenefits: [
      'Shortest lock-in period (3 years) compared to PPF (15 yrs) or Tax Saving FD (5 yrs)',
      'Potential for high inflation-beating equity returns (12–15% CAGR)',
      'SIP option available (each SIP installment has a separate 3-year lock-in)',
      'LTCG up to ₹1.25 Lakhs per FY across equity is 100% tax-free under Section 112A; excess taxed at only 12.5%'
    ],
    lockInDetails: '3 Years from the date of purchase or SIP unit allotment. Units cannot be redeemed or switched before 36 months.',
    withdrawalRules: '100% redeemable anytime after 3 years. Systematic Withdrawal Plan (SWP) can be enabled post-lock-in.',
    suitableFor: 'Young professionals, tech employees, and aggressive/moderate investors with a 5+ year investment horizon.',
    recommendedAllocationPercentage: 50,
  },
  {
    id: 'ppf',
    name: 'Public Provident Fund (PPF)',
    category: 'PPF',
    section: 'Section 80C',
    lockInPeriod: '15 Years (Partial withdrawal from 7th year)',
    taxTreatment: 'EEE',
    expectedReturnRate: 7.1, // Sovereign rate compounded annually
    riskLevel: 'Low',
    maxAnnualDeduction: 150000,
    eligibleUnderNewRegime: false,
    taxSavingsOldRegime30: 46800,
    taxSavingsNewRegime: 0,
    description: 'Government of India backed statutory savings scheme offering guaranteed capital protection, sovereign backing, and complete EEE (Exempt-Exempt-Exempt) tax-free status on investment, interest, and maturity.',
    keyBenefits: [
      'Triple-Exempt (EEE) status: Contribution is tax-exempt, annual interest is 100% tax-free, and maturity corpus is completely tax-free',
      'Sovereign safety: Backed by Central Government guarantee with zero market volatility',
      'Compound interest calculated monthly (invest between 1st and 5th of the month to maximize interest)',
      'Can be extended in blocks of 5 years indefinitely with or without further contributions'
    ],
    lockInDetails: '15 Financial Years. Partial withdrawals permitted from the 7th financial year (up to 50% of 4th preceding year balance). Loan facility available from 3rd to 6th year.',
    withdrawalRules: 'Full redemption on completion of 15 years. Partial emergency withdrawal permitted up to 50% after 6 complete financial years.',
    suitableFor: 'Conservative debt allocation, capital preservation, long-term child education fund, and risk-free retirement base.',
    recommendedAllocationPercentage: 30,
  },
  {
    id: 'nps_self',
    name: 'National Pension System - Self Contribution (Tier 1)',
    category: 'NPS_Self',
    section: 'Section 80CCD(1B) [Exclusive] + 80CCD(1)',
    lockInPeriod: 'Till Age 60 (Superannuation)',
    taxTreatment: 'EET',
    expectedReturnRate: 10.5, // 9% - 12% across Auto/Active choice
    riskLevel: 'Moderate',
    maxAnnualDeduction: 50000, // Exclusive additional deduction
    eligibleUnderNewRegime: false,
    taxSavingsOldRegime30: 15600, // ₹50,000 * 31.2%
    taxSavingsNewRegime: 0,
    description: 'Market-linked voluntary retirement scheme regulated by PFRDA. Offers an exclusive additional tax deduction of ₹50,000 under Section 80CCD(1B) over and above the ₹1.5 Lakhs Section 80C limit.',
    keyBenefits: [
      'Exclusive ₹50,000 deduction under Section 80CCD(1B) available exclusively over & above Section 80C',
      'Ultra-low fund management charges (~0.09% p.a., lowest among all pension funds globally)',
      'Asset choice flexibility: Choose up to 75% Equity (Scheme E), Corporate Debt (Scheme C), and Government Securities (Scheme G)',
      '60% lump-sum withdrawal at age 60 is 100% TAX-FREE; remaining 40% converted to monthly annuity pension'
    ],
    lockInDetails: 'Locked till age 60. Partial withdrawal up to 25% of self-contributions allowed after 3 years for critical illness, higher education, or buying first residential home.',
    withdrawalRules: 'At age 60: Minimum 40% must be used to purchase an annuity (provides monthly pension); remaining 60% can be withdrawn as a tax-free lump sum.',
    suitableFor: 'All salaried and self-employed individuals seeking extra tax relief beyond 80C and a structured retirement nest egg.',
    recommendedAllocationPercentage: 20,
  },
  {
    id: 'nps_employer',
    name: 'Corporate NPS - Employer Contribution (Tier 1)',
    category: 'NPS_Employer',
    section: 'Section 80CCD(2)',
    lockInPeriod: 'Till Age 60',
    taxTreatment: 'EET',
    expectedReturnRate: 10.5,
    riskLevel: 'Moderate',
    maxAnnualDeduction: 420000, // Up to 14% of Basic Salary
    eligibleUnderNewRegime: true, // EXTREMELY IMPORTANT: ALLOWED IN NEW REGIME TOO!
    taxSavingsOldRegime30: 93600, // e.g. on ₹3L employer contribution @ 31.2%
    taxSavingsNewRegime: 93600, // Budget 2024 enhanced to 14% for private sector under New Regime
    description: 'Employer contribution to employee NPS Tier-1 account. Budget 2024 increased deduction limit to 14% of Basic Salary for private sector employees too under the New Tax Regime (Section 115BAC).',
    keyBenefits: [
      'Deductible in BOTH Old and New Tax Regimes under Section 80CCD(2)',
      'Budget 2024 parity: Private sector employees can claim up to 14% of (Basic + DA) under New Regime (was 10% earlier)',
      'Directly reduces gross CTC taxable salary with zero out-of-pocket payroll hassle',
      'Massive tax reduction for high earners (e.g. ₹20L Basic can save ~₹87,000 tax annually)'
    ],
    lockInDetails: 'Governed by PFRDA Tier-1 rules till retirement/age 60.',
    withdrawalRules: '60% tax-free lump sum at age 60 + 40% annuity pension.',
    suitableFor: 'High CTC tech professionals wanting to minimize taxes in New Tax Regime.',
    recommendedAllocationPercentage: 100,
  },
  {
    id: 'ssy',
    name: 'Sukanya Samriddhi Yojana (SSY)',
    category: 'SSY',
    section: 'Section 80C',
    lockInPeriod: '21 Years (or marriage of girl child after age 18)',
    taxTreatment: 'EEE',
    expectedReturnRate: 8.2,
    riskLevel: 'Low',
    maxAnnualDeduction: 150000,
    eligibleUnderNewRegime: false,
    taxSavingsOldRegime30: 46800,
    taxSavingsNewRegime: 0,
    description: 'Government backed dedicated welfare scheme for the girl child below 10 years of age. Highest government-fixed interest rate (8.2% p.a.) with full EEE tax exemption.',
    keyBenefits: [
      'Highest interest rate among all small savings schemes (8.2% p.a.)',
      '100% EEE tax-free status on deposits, interest, and maturity',
      'Deposit for 15 years; account matures after 21 years',
      'Partial withdrawal of 50% allowed for higher education after girl child turns 18'
    ],
    lockInDetails: 'Matures after 21 years from opening date or on marriage after 18 years.',
    withdrawalRules: 'Full closure upon 21 years. 50% withdrawal for higher education.',
    suitableFor: 'Parents with girl children under 10 years seeking guaranteed education/marriage corpus.',
    recommendedAllocationPercentage: 25,
  },
  {
    id: 'scss',
    name: 'Senior Citizens Savings Scheme (SCSS)',
    category: 'SCSS',
    section: 'Section 80C',
    lockInPeriod: '5 Years',
    taxTreatment: 'ETE',
    expectedReturnRate: 8.2,
    riskLevel: 'Low',
    maxAnnualDeduction: 150000,
    eligibleUnderNewRegime: false,
    taxSavingsOldRegime30: 46800,
    taxSavingsNewRegime: 0,
    description: 'Government scheme for individuals aged 60+ (or 55+ for VRS) offering regular quarterly interest payouts.',
    keyBenefits: [
      'Guaranteed 8.2% annual interest paid quarterly',
      'Maximum deposit limit up to ₹30 Lakhs per senior citizen',
      'Eligible for Section 80C tax deduction up to ₹1.5 Lakhs in year of deposit',
      'Can be extended by 3 years after 5-year maturity'
    ],
    lockInDetails: '5 years tenure. Premature closure permitted with 1–1.5% penalty.',
    withdrawalRules: 'Quarterly interest credited to bank; principal returned after 5 years.',
    suitableFor: 'Retirees and senior citizens needing regular income.',
    recommendedAllocationPercentage: 20,
  },
  {
    id: 'health_80d',
    name: 'Section 80D Health Insurance (Mediclaim)',
    category: 'Health_80D',
    section: 'Section 80D',
    lockInPeriod: 'Annual Renewable',
    taxTreatment: 'EEE',
    expectedReturnRate: 0, // Protection
    riskLevel: 'Low',
    maxAnnualDeduction: 100000, // Self 25k/50k + Parents 50k
    eligibleUnderNewRegime: false,
    taxSavingsOldRegime30: 31200,
    taxSavingsNewRegime: 0,
    description: 'Tax deduction on health insurance premiums paid for self, spouse, dependent children (₹25k / ₹50k senior) and parents (₹25k / ₹50k senior). Also includes ₹5,000 preventive health checkup.',
    keyBenefits: [
      'Deduction up to ₹25,000 for self & family (<60 yrs) or ₹50,000 if senior citizen',
      'Additional deduction up to ₹50,000 for senior citizen parents',
      'Includes ₹5,000 within the limit for preventive health check-ups',
      'Essential protection shielding wealth from medical emergencies'
    ],
    lockInDetails: '1-3 Year policy tenures.',
    withdrawalRules: 'Non-investment health indemnity cover.',
    suitableFor: 'All taxpayers to safeguard against hospitalization costs.',
    recommendedAllocationPercentage: 10,
  },
  {
    id: 'homeloan_24b',
    name: 'Section 24(b) Home Loan Interest',
    category: 'HomeLoan_24b',
    section: 'Section 24(b)',
    lockInPeriod: '5 Years from possession',
    taxTreatment: 'EEE',
    expectedReturnRate: 0,
    riskLevel: 'Low',
    maxAnnualDeduction: 200000,
    eligibleUnderNewRegime: false,
    taxSavingsOldRegime30: 62400,
    taxSavingsNewRegime: 0,
    description: 'Deduction of up to ₹2,00,000 on interest paid towards home loan for self-occupied residential property under the Old Tax Regime.',
    keyBenefits: [
      'Up to ₹2,00,000 deduction on home loan interest under Section 24(b)',
      'Principal repayment also deductible up to ₹1,50,000 within Section 80C',
      'Stamp duty and registration charges also eligible under 80C in the year of purchase'
    ],
    lockInDetails: 'Property must not be sold within 5 years of possession to retain 80C benefits.',
    withdrawalRules: 'N/A',
    suitableFor: 'Homeowners servicing an active home loan.',
    recommendedAllocationPercentage: 0,
  }
];

export function optimizeTaxSavingInvestments(
  profile: WealthProfile,
  salary: SalaryBreakdown,
  deductions: TaxDeductions,
  availableBudgetAnnual: number = 200000
): TaxOptimizationStrategy {
  const age = profile.currentAge || 30;
  const risk = profile.riskTolerance || 'Moderate';
  const basicSalary = salary.basicSalary || 1800000;

  // Max Section 80C basket: ₹1,50,000
  // Existing mandatory EPF by employee counts towards 80C
  const employeeEPFAnnual = salary.employeePF || Math.min(basicSalary * 0.12, 150000);
  const remaining80CCapacity = Math.max(0, 150000 - employeeEPFAnnual);

  let elssAllocation = 0;
  let ppfAllocation = 0;
  let npsSelfAllocation = 0;
  let npsEmployerAllocation = 0;
  const healthInsuranceAllocation = Math.min(75000, deductions.section80D_Self + deductions.section80D_Parents || 50000);

  // 1. Corporate NPS 80CCD(2): Best for high earners (Allowed in New Regime too!)
  const maxEmployerNPS = Math.round(basicSalary * 0.14);
  npsEmployerAllocation = Math.min(deductions.section80CCD_2 || maxEmployerNPS, maxEmployerNPS);

  // 2. 80C Allocation split between ELSS and PPF based on risk and age
  if (risk === 'Aggressive' || age < 35) {
    elssAllocation = Math.min(remaining80CCapacity, Math.round(availableBudgetAnnual * 0.60));
    ppfAllocation = Math.min(Math.max(0, remaining80CCapacity - elssAllocation), Math.round(availableBudgetAnnual * 0.20));
  } else if (risk === 'Moderate') {
    elssAllocation = Math.min(remaining80CCapacity, Math.round(availableBudgetAnnual * 0.45));
    ppfAllocation = Math.min(Math.max(0, remaining80CCapacity - elssAllocation), Math.round(availableBudgetAnnual * 0.35));
  } else {
    ppfAllocation = Math.min(remaining80CCapacity, Math.round(availableBudgetAnnual * 0.60));
    elssAllocation = Math.min(Math.max(0, remaining80CCapacity - ppfAllocation), Math.round(availableBudgetAnnual * 0.20));
  }

  // 3. Section 80CCD(1B) NPS Self: Dedicated ₹50,000 extra deduction
  const remainingBudgetForNPS = Math.max(0, availableBudgetAnnual - elssAllocation - ppfAllocation);
  npsSelfAllocation = Math.min(50000, remainingBudgetForNPS > 0 ? Math.min(50000, remainingBudgetForNPS) : 50000);

  const totalInvestment = elssAllocation + ppfAllocation + npsSelfAllocation;

  // Deductions in Old Regime
  const totalDeduction80C = Math.min(150000, employeeEPFAnnual + elssAllocation + ppfAllocation);
  const totalDeductionOldRegime = totalDeduction80C + npsSelfAllocation + npsEmployerAllocation + healthInsuranceAllocation;
  
  // Deductions in New Regime (Employer NPS 80CCD(2) is allowed!)
  const totalDeductionNewRegime = npsEmployerAllocation;

  // Tax savings calculated at 30% slab rate + 4% cess (31.2%)
  const taxSavedOldRegime = Math.round(totalDeductionOldRegime * 0.312);
  const taxSavedNewRegime = Math.round(totalDeductionNewRegime * 0.312);

  // Wealth Compounding Projections over 10 and 15 years
  // ELSS @ 13.5% CAGR, PPF @ 7.1% CAGR, NPS @ 10.5% CAGR
  const compoundCorpus = (annualAmt: number, rate: number, years: number) => {
    const r = rate / 100;
    return Math.round(annualAmt * ((Math.pow(1 + r, years) - 1) / r) * (1 + r));
  };

  const wealthProjected10Yrs = 
    compoundCorpus(elssAllocation, 13.5, 10) +
    compoundCorpus(ppfAllocation, 7.1, 10) +
    compoundCorpus(npsSelfAllocation + npsEmployerAllocation, 10.5, 10);

  const wealthProjected15Yrs = 
    compoundCorpus(elssAllocation, 13.5, 15) +
    compoundCorpus(ppfAllocation, 7.1, 15) +
    compoundCorpus(npsSelfAllocation + npsEmployerAllocation, 10.5, 15);

  const strategicTips: string[] = [
    `ELSS (₹${elssAllocation.toLocaleString('en-IN')}/yr): Shortest 3-year lock-in with equity compounding. Sell post-3 years and re-invest up to ₹1.25L tax-free gain annually.`,
    `PPF (₹${ppfAllocation.toLocaleString('en-IN')}/yr): Provides 100% tax-free EEE safety. Deposit before the 5th of every month to earn interest on the whole month.`,
    `NPS Self 80CCD(1B) (₹${npsSelfAllocation.toLocaleString('en-IN')}/yr): Gives an exclusive ₹50k tax shelter saving ₹15,600 tax in the 30% slab.`,
    `Corporate NPS 80CCD(2) (₹${npsEmployerAllocation.toLocaleString('en-IN')}/yr): Claim up to 14% of Basic. This is one of the FEW deductions allowed in the New Tax Regime (Section 115BAC).`
  ];

  return {
    elssAllocation,
    ppfAllocation,
    npsSelfAllocation,
    npsEmployerAllocation,
    healthInsuranceAllocation,
    totalInvestment,
    totalDeductionOldRegime,
    totalDeductionNewRegime,
    taxSavedOldRegime,
    taxSavedNewRegime,
    wealthProjected10Yrs,
    wealthProjected15Yrs,
    strategicTips,
  };
}
