export type TaxRegime = 'new' | 'old';
export type FinancialYear = '2024-25' | '2025-26';

export interface TaxDeductions {
  section80C: number; // Max 1,50,000 (PPF, EPF, ELSS, Term Insurance, etc.)
  section80D_Self: number; // Health Insurance self/family (Max 25k/50k)
  section80D_Parents: number; // Health Insurance parents (Max 25k/50k senior)
  section80CCD_1B: number; // NPS self-contribution (Max 50,000)
  section80CCD_2: number; // Employer NPS contribution (up to 14% of Basic)
  section24b_HomeLoan: number; // Home loan interest (Max 2,00,000)
  section80E_EducationLoan: number; // Education loan interest
  section80TTA: number; // Savings interest (Max 10k)
  section80G_Donations: number; // Approved donations
  otherDeductions: number;
}

export interface SalaryBreakdown {
  ctcAnnual: number;
  basicSalary: number;
  hraReceived: number;
  rentPaidAnnual: number;
  isMetroCity: boolean;
  ltaReceived: number;
  specialAllowance: number;
  employerPF: number;
  employeePF: number;
  professionalTax: number;
  variableBonus: number;
  otherPerquisites: number;
}

export interface TaxCalculationResult {
  regime: TaxRegime;
  grossIncome: number;
  standardDeduction: number;
  hraExemption: number;
  totalExemptions: number;
  grossTotalIncome: number;
  totalDeductionsChapterVIA: number;
  netTaxableIncome: number;
  baseTax: number;
  rebate87A: number;
  taxAfterRebate: number;
  surcharge: number;
  surchargeRate: number;
  cess: number; // 4%
  totalTaxLiability: number;
  effectiveTaxRate: number;
  monthlyInHand: number;
  annualInHand: number;
  monthlyTDS: number;
  monthlyEPF: number;
  monthlyProfessionalTax: number;
  slabBreakdown: Array<{
    bracket: string;
    rate: number;
    taxableAmountInSlab: number;
    tax: number;
  }>;
}

export type AssetCategory = 
  | 'indian_listed_equity' 
  | 'equity_mutual_fund' 
  | 'us_equity_rsu' 
  | 'unlisted_shares' 
  | 'real_estate' 
  | 'debt_mutual_fund' 
  | 'sovereign_gold_bond' 
  | 'gold_etf_physical'
  | 'unlisted_bonds_debentures'
  | 'crypto_vda';

export interface CapitalGainTransaction {
  id: string;
  assetName: string;
  category: AssetCategory;
  buyDate: string;
  sellDate: string;
  buyPrice: number;
  sellPrice: number;
  quantity: number;
  transferExpenses: number;
  isGrandfathered?: boolean; // Equity before Jan 31 2018 or Real estate before July 23 2024
  fmvAsOnJan2018?: number; // For equity grandfathering Section 112A (Highest trade price on 31 Jan 2018)
  buyCIIYear?: string; // For real estate CII calculation e.g. "2018-19"
  sellCIIYear?: string; // e.g. "2024-25"
  realEstateGrandfatherChoice?: 'auto_best' | 'without_indexation_12_5' | 'with_indexation_20';
  improvementCost?: number;
}

export interface CapitalGainItemDetail {
  id: string;
  assetName: string;
  category: AssetCategory;
  holdingMonths: number;
  gainType: 'STCG' | 'LTCG';
  grossGain: number;
  netGain: number;
  effectiveCost: number;
  indexedCost?: number;
  inflationFactor?: number;
  taxRate: number;
  taxPayable: number;
  specialRules: string;
  grandfatheringNote?: string;
  realEstateComparison?: {
    taxWithoutIndexation12_5: number;
    taxWithIndexation20: number;
    indexedCost: number;
    indexedGain: number;
    recommendedOption: 'without_indexation' | 'with_indexation';
    taxSavedByChoice: number;
  };
}

export interface LossSetOffSummary {
  stclIncurred: number;
  ltclIncurred: number;
  stclSetOffAgainstSTCG: number;
  stclSetOffAgainstLTCG: number;
  ltclSetOffAgainstLTCG: number;
  unabsorbedSTCLCarryForward: number;
  unabsorbedLTCLCarryForward: number;
  netTaxableSTCG: number;
  netTaxableLTCG: number;
}

export interface CapitalGainsSummary {
  stcgTotal: number;
  stcgTax: number;
  ltcgTotal: number;
  ltcgExemptionApplied: number;
  ltcgTaxable: number;
  ltcgTax: number;
  vdaTax: number;
  totalCapitalGainsTax: number;
  effectiveTaxRate: number;
  lossSetOffSummary: LossSetOffSummary;
  details: CapitalGainItemDetail[];
}

export interface TaxSavingInstrument {
  id: string;
  name: string;
  category: 'ELSS' | 'PPF' | 'NPS_Self' | 'NPS_Employer' | 'SSY' | 'SCSS' | 'Health_80D' | 'HomeLoan_24b';
  section: string;
  lockInPeriod: string;
  taxTreatment: 'EEE' | 'EET' | 'ETE';
  expectedReturnRate: number; // % p.a.
  riskLevel: 'Low' | 'Moderate' | 'High';
  maxAnnualDeduction: number;
  eligibleUnderNewRegime: boolean;
  taxSavingsOldRegime30: number; // Tax saved at 30% slab + 4% cess
  taxSavingsNewRegime: number;
  description: string;
  keyBenefits: string[];
  lockInDetails: string;
  withdrawalRules: string;
  suitableFor: string;
  recommendedAllocationPercentage: number;
}

export interface TaxOptimizationStrategy {
  elssAllocation: number;
  ppfAllocation: number;
  npsSelfAllocation: number;
  npsEmployerAllocation: number;
  healthInsuranceAllocation: number;
  totalInvestment: number;
  totalDeductionOldRegime: number;
  totalDeductionNewRegime: number;
  taxSavedOldRegime: number;
  taxSavedNewRegime: number;
  wealthProjected10Yrs: number;
  wealthProjected15Yrs: number;
  strategicTips: string[];
}

export interface AdvanceTaxInstallment {
  quarter: string;
  dueDate: string;
  percentageCumulative: number;
  expectedTaxDue: number;
  paidAmount: number;
  shortfall: number;
  interest234C: number;
}

export type ITRFormType = 'ITR-1' | 'ITR-2' | 'ITR-3' | 'ITR-4';

export interface ITRClassificationResult {
  form: ITRFormType;
  title: string;
  description: string;
  reasons: string[];
  mandatorySchedules: string[];
  exemptThresholds: string;
}

export interface ScheduleFAItem {
  id: string;
  countryCode: string; // e.g., 2 - USA
  countryName: string;
  entityName: string; // e.g., Alphabet Inc, Microsoft Corp
  entityAddress: string;
  zipCode: string;
  natureOfEntity: string; // Equity Shares / RSUs
  dateOfAcquisition: string;
  initialValueInvestedINR: number;
  peakValueDuringPeriodINR: number;
  closingValueAsOfDec31INR: number;
  grossIncomeDerivedINR: number; // Dividend
  natureOfIncome: string; // Dividend / Capital Gain
  taxesPaidInForeignCountryINR: number; // US 25% WHT
  eligibleForDTAASect90: boolean;
}

export interface StockEvaluationData {
  symbol: string;
  name: string;
  market: 'NSE' | 'BSE' | 'NASDAQ' | 'NYSE';
  sector: string;
  currentPrice: number;
  currency: 'INR' | 'USD';
  change24h: number;
  change24hPercent: number;
  peRatio: number;
  industryPE: number;
  pbRatio: number;
  evToEbitda: number;
  roe: number; // %
  roce: number; // %
  debtToEquity: number;
  freeCashFlowYield: number; // %
  dividendYield: number; // %
  marketCapCr: number;
  promoterHoldingPercent: number;
  promoterPledgedPercent: number;
  fiiHoldingPercent: number;
  diiHoldingPercent: number;
  sma50: number;
  sma200: number;
  rsi14: number;
  macdStatus: 'Bullish Crossover' | 'Bearish Crossover' | 'Neutral';
  high52W: number;
  low52W: number;
  compositeScore: number; // 1 - 100
  scoreBreakdown: {
    valuation: number; // /25
    financialQuality: number; // /25
    growth: number; // /25
    momentum: number; // /25
  };
  verdict: 'Strong Buy' | 'Accumulate' | 'Hold' | 'Caution' | 'Overvalued';
  aiMoatSummary?: string;
  aiRisks?: string[];
  aiGrowthDrivers?: string[];
}

export interface ForexRateItem {
  pair: string;
  baseCurrency: string;
  quoteCurrency: string;
  rate: number;
  changePercent: number;
  high24h: number;
  low24h: number;
  sbiTTBuyingRate: number; // For Rule 115 RSU tax calculation
  spreadPercent: number;
  updatedAt: string;
}

export interface MarketNewsItem {
  id: string;
  title: string;
  source: string;
  timestamp: string;
  category: 'Indian Markets' | 'Global Macro' | 'Tax & Policy' | 'Tech & RSUs' | 'RBI & Rates';
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  impactScore: number; // 1 - 10
  relatedTickers: string[];
  summary: string;
  keyTakeaway: string;
}

export interface WealthProfile {
  monthlyGrossIncome: number;
  monthlyFixedLivingExpenses: number;
  existingLiquidEmergencyFund: number;
  targetRetirementAge: number;
  currentAge: number;
  existingNetWorth: number;
  riskTolerance: 'Conservative' | 'Moderate' | 'Aggressive';
  hasUSRSUs: boolean;
  monthlyRSUVestingINR: number;
  dependentsCount: number;
  existingEPF_PPF: number;
  existingDirectEquity: number;
  existingGold: number;
  existingRealEstate: number;
  annualInflationPercent: number;
  expectedPortfolioReturnPercent: number;
}

export interface WealthAllocationPlan {
  netMonthlyIncome: number;
  emergencyFundRequired: number; // 6 months of expenses
  emergencyFundShortfall: number;
  monthlyAllocations: {
    livingExpenses: { amount: number; percentage: number; rationale: string };
    emergencyReserve: { amount: number; percentage: number; recommendedInstruments: string[]; rationale: string };
    shortTermDebtTaxSaver: { amount: number; percentage: number; recommendedInstruments: string[]; rationale: string };
    longTermWealthEquity: { amount: number; percentage: number; recommendedInstruments: string[]; rationale: string };
    satelliteGoldAndDiversification: { amount: number; percentage: number; recommendedInstruments: string[]; rationale: string };
  };
  assetClassDistribution: Array<{
    name: string;
    percentage: number;
    monthlyAmount: number;
    recommendedHoldings: string;
    taxEfficiencyTip: string;
  }>;
  fireProjections: {
    fireCorpusRequired: number;
    projectedCorpusAtRetirement: number;
    yearsToFIRE: number;
    monthlySustainableWithdrawalPostRetirement: number;
  };
}

export interface AIAdvisorMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  intent?: 'tax_optimization' | 'capital_gains' | 'itr_filing' | 'stock_eval' | 'schedule_fa' | 'wealth_planning';
  content: string;
  structuredData?: any;
}
