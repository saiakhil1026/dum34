import { ITRClassificationResult, ITRFormType, ScheduleFAItem } from '../types';

export interface ITRUserInput {
  annualIncome: number;
  hasSalaryIncome: boolean;
  hasCapitalGains: boolean;
  hasForeignAssetsOrRSUs: boolean;
  hasBusinessIncome: boolean;
  hasFnOOrIntraday: boolean;
  hasCryptoVDA: boolean;
  housePropertyCount: number;
  isDirectorInCompany: boolean;
  hasUnlistedShares: boolean;
  hasAgriculturalIncomeOver5k: boolean;
  isPresumptiveSection44AD_ADA: boolean;
}

export function classifyITRForm(input: ITRUserInput): ITRClassificationResult {
  const reasons: string[] = [];
  const mandatorySchedules: string[] = [];

  // Rule 1: Business income, F&O trading, Intra-day, or Crypto/VDA -> ITR-3
  if (input.hasFnOOrIntraday || input.hasCryptoVDA || (input.hasBusinessIncome && !input.isPresumptiveSection44AD_ADA)) {
    if (input.hasFnOOrIntraday) reasons.push('F&O (Futures & Options) and Intra-day equity trading are legally classified as speculative/non-speculative business income under Section 43(5).');
    if (input.hasCryptoVDA) reasons.push('Virtual Digital Assets (VDA / Crypto) requires Schedule VDA reporting under Section 115BBH (flat 30% tax).');
    if (input.hasBusinessIncome) reasons.push('Standard Business or Professional Income requiring Profit & Loss and Balance Sheet statements.');
    
    mandatorySchedules.push('Schedule BP (Business & Profession)', 'Schedule P&L', 'Schedule Balance Sheet');
    if (input.hasCryptoVDA) mandatorySchedules.push('Schedule VDA');
    if (input.hasCapitalGains) mandatorySchedules.push('Schedule CG (Capital Gains)');
    if (input.hasForeignAssetsOrRSUs) mandatorySchedules.push('Schedule FA (Foreign Assets)', 'Schedule FSI (Foreign Source Income)');

    return {
      form: 'ITR-3',
      title: 'ITR-3 (For Individuals & HUFs with Business / Trading / F&O Income)',
      description: 'Applicable for tech professionals & individuals with proprietary business, freelance profession, derivatives (F&O) trading, or crypto assets.',
      reasons,
      mandatorySchedules,
      exemptThresholds: 'Audit required if turnover > ₹10 Cr (95% digital transactions) or > ₹2 Cr (cash).',
    };
  }

  // Rule 2: Presumptive Taxation (44AD / 44ADA) -> ITR-4
  if (input.isPresumptiveSection44AD_ADA && input.annualIncome <= 5000000 && !input.hasCapitalGains && !input.hasForeignAssetsOrRSUs) {
    reasons.push('Opting for Section 44ADA (Professionals up to ₹75L/₹50L with 50% deemed profit) or Section 44AD (Small Business).');
    reasons.push('Total income is within ₹50 Lakhs limit.');
    mandatorySchedules.push('Schedule BP (Presumptive 44AD/44ADA/44AE)');

    return {
      form: 'ITR-4',
      title: 'ITR-4 (Sugam - Presumptive Taxation for Small Business & Freelancers)',
      description: 'Simplified return for resident individuals declaring presumptive profits under Sections 44AD, 44ADA, or 44AE with total income up to ₹50 Lakhs.',
      reasons,
      mandatorySchedules,
      exemptThresholds: 'Gross receipts limit ₹75 Lakhs for Section 44ADA (with <=5% cash receipts).',
    };
  }

  // Rule 3: Capital Gains, US RSUs / Foreign Assets, Multiple House Properties, High Income (>50L), Unlisted Shares, Directorship -> ITR-2
  const requiresITR2 = 
    input.hasCapitalGains || 
    input.hasForeignAssetsOrRSUs || 
    input.annualIncome > 5000000 || 
    input.housePropertyCount > 1 || 
    input.isDirectorInCompany || 
    input.hasUnlistedShares || 
    input.hasAgriculturalIncomeOver5k;

  if (requiresITR2) {
    if (input.hasForeignAssetsOrRSUs) {
      reasons.push('Holding Foreign Assets (US RSUs/ESPPs from Google, Microsoft, Meta, Apple, Amazon, US Brokerage accounts like Morgan Stanley, E*TRADE, Charles Schwab) requires mandatory Schedule FA reporting.');
      mandatorySchedules.push('Schedule FA (Foreign Assets)', 'Schedule FSI (Foreign Source Income)', 'Schedule TR (Tax Relief u/s 90/91 DTAA)');
    }
    if (input.hasCapitalGains) {
      reasons.push('Capital gains from Equities, Mutual Funds, Real Estate, or Gold requires detailed Schedule CG reporting.');
      mandatorySchedules.push('Schedule CG (Capital Gains)', 'Schedule 112A (LTCG Equity Grandfathering & ₹1.25L Exemption)');
    }
    if (input.annualIncome > 5000000) {
      reasons.push('Total income exceeds ₹50 Lakhs (Mandatory Schedule AL for Asset & Liability reporting).');
      mandatorySchedules.push('Schedule AL (Assets and Liabilities for Income > ₹50 Lakhs)');
    }
    if (input.housePropertyCount > 1) {
      reasons.push('More than one house property owned.');
      mandatorySchedules.push('Schedule HP (House Property)');
    }
    if (input.isDirectorInCompany || input.hasUnlistedShares) {
      reasons.push('Holding unlisted equity shares or directorship in an Indian or foreign company.');
    }

    return {
      form: 'ITR-2',
      title: 'ITR-2 (For Salaried Individuals with Capital Gains & Foreign Assets / RSUs)',
      description: 'The standard and mandatory return form for software engineers, high-earners, and investors with stock gains, foreign RSUs/ESPPs, or multiple assets.',
      reasons,
      mandatorySchedules,
      exemptThresholds: 'Schedule FA non-disclosure can attract penalty of ₹10 Lakhs under the Black Money Act (Section 43).',
    };
  }

  // Rule 4: Plain salary + 1 house property + interest income <= 50L -> ITR-1
  reasons.push('Income purely from Salary, One House Property, and Other Sources (Savings/FD Interest).');
  reasons.push('Total annual income is under ₹50 Lakhs with no capital gains or foreign asset holdings.');
  mandatorySchedules.push('Form Part A (General Information)', 'Salary & House Property Summary');

  return {
    form: 'ITR-1',
    title: 'ITR-1 (Sahaj - Simplified Salary & Single Property Return)',
    description: 'The simplest return for resident individuals with salary income under ₹50 Lakhs and no capital market gains or overseas holdings.',
    reasons,
    mandatorySchedules,
    exemptThresholds: 'Applicable for total income up to ₹50,00,000.',
  };
}

export function generateSampleScheduleFAData(): ScheduleFAItem[] {
  return [
    {
      id: 'fa-1',
      countryCode: '002',
      countryName: 'United States of America (USA)',
      entityName: 'Alphabet Inc. (Google LLC)',
      entityAddress: '1600 Amphitheatre Pkwy, Mountain View, CA 94043',
      zipCode: '94043',
      natureOfEntity: 'Listed Equity Shares (Class A / Class C RSUs)',
      dateOfAcquisition: '2024-03-25',
      initialValueInvestedINR: 1450000,
      peakValueDuringPeriodINR: 1980000,
      closingValueAsOfDec31INR: 1890000,
      grossIncomeDerivedINR: 18500, // Dividend
      natureOfIncome: 'Dividend Income',
      taxesPaidInForeignCountryINR: 4625, // 25% US Withholding Tax
      eligibleForDTAASect90: true,
    },
    {
      id: 'fa-2',
      countryCode: '002',
      countryName: 'United States of America (USA)',
      entityName: 'Microsoft Corporation',
      entityAddress: 'One Microsoft Way, Redmond, WA 98052',
      zipCode: '98052',
      natureOfEntity: 'Listed Equity Shares (ESPP & RSUs)',
      dateOfAcquisition: '2023-08-15',
      initialValueInvestedINR: 2200000,
      peakValueDuringPeriodINR: 2850000,
      closingValueAsOfDec31INR: 2740000,
      grossIncomeDerivedINR: 24000,
      natureOfIncome: 'Dividend Income',
      taxesPaidInForeignCountryINR: 6000,
      eligibleForDTAASect90: true,
    },
  ];
}
