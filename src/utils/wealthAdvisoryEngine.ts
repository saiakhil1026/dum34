import { WealthProfile, WealthAllocationPlan } from '../types';

export function calculateWealthPlan(profile: WealthProfile): WealthAllocationPlan {
  // Compute monthly net disposable income based on income
  // Estimated after 25-30% effective tax on gross
  const monthlyGross = profile.monthlyGrossIncome;
  const estimatedTaxRate = monthlyGross > 400000 ? 0.28 : monthlyGross > 200000 ? 0.22 : 0.15;
  const netMonthlyIncome = Math.round(monthlyGross * (1 - estimatedTaxRate));

  const mandatoryMonthlyExpenses = profile.monthlyFixedLivingExpenses;
  const emergencyFundTarget = mandatoryMonthlyExpenses * 6; // 6 months reserve
  const emergencyFundShortfall = Math.max(0, emergencyFundTarget - profile.existingLiquidEmergencyFund);

  // Allocation ratios based on risk tolerance and profile
  let livingPct = Math.min(40, Math.max(20, Math.round((mandatoryMonthlyExpenses / netMonthlyIncome) * 100)));
  if (isNaN(livingPct) || livingPct <= 0) livingPct = 30;

  let emergencyAllocationPct = 0;
  if (emergencyFundShortfall > 0) {
    emergencyAllocationPct = Math.min(20, Math.round((emergencyFundShortfall / (netMonthlyIncome * 6)) * 100));
    if (emergencyAllocationPct === 0) emergencyAllocationPct = 10;
  }

  // Split remainder between Tax-Saving Instruments (ELSS/PPF/NPS), Core Equity, and Satellite/Diversification
  const remainingSurplusPct = Math.max(0, 100 - livingPct - emergencyAllocationPct);

  let taxSavingAndDebtPct = 20;
  let equityPct = 55;
  let satellitePct = 15;

  if (profile.riskTolerance === 'Conservative') {
    taxSavingAndDebtPct = Math.round(remainingSurplusPct * 0.45);
    equityPct = Math.round(remainingSurplusPct * 0.40);
    satellitePct = remainingSurplusPct - taxSavingAndDebtPct - equityPct;
  } else if (profile.riskTolerance === 'Moderate') {
    taxSavingAndDebtPct = Math.round(remainingSurplusPct * 0.30);
    equityPct = Math.round(remainingSurplusPct * 0.55);
    satellitePct = remainingSurplusPct - taxSavingAndDebtPct - equityPct;
  } else { // Aggressive
    taxSavingAndDebtPct = Math.round(remainingSurplusPct * 0.20);
    equityPct = Math.round(remainingSurplusPct * 0.65);
    satellitePct = remainingSurplusPct - taxSavingAndDebtPct - equityPct;
  }

  const livingAmount = Math.round((netMonthlyIncome * livingPct) / 100);
  const emergencyAmount = Math.round((netMonthlyIncome * emergencyAllocationPct) / 100);
  const taxSavingAndDebtAmount = Math.round((netMonthlyIncome * taxSavingAndDebtPct) / 100);
  const equityAmount = Math.round((netMonthlyIncome * equityPct) / 100);
  const satelliteAmount = Math.round((netMonthlyIncome * satellitePct) / 100);

  // Asset class distribution table with explicit ELSS, PPF, and NPS breakdowns
  const assetClassDistribution = [
    {
      name: 'ELSS Mutual Funds (Section 80C Tax-Saver)',
      percentage: Math.round(taxSavingAndDebtPct * 0.40),
      monthlyAmount: Math.round(taxSavingAndDebtAmount * 0.40),
      recommendedHoldings: 'Mirae Asset ELSS Tax Saver, Quant ELSS Tax Saver, Parag Parikh ELSS',
      taxEfficiencyTip: 'Shortest 3-year lock-in with equity compounding (13.5% CAGR). Harvest gains under ₹1.25 Lakhs tax-free limit annually post lock-in.',
    },
    {
      name: 'Public Provident Fund (PPF) & EPF/VPF',
      percentage: Math.round(taxSavingAndDebtPct * 0.35),
      monthlyAmount: Math.round(taxSavingAndDebtAmount * 0.35),
      recommendedHoldings: 'PPF (₹1.5L max/year @ 7.1% EEE), VPF / EPF (8.25% sovereign tax-free interest)',
      taxEfficiencyTip: '100% Triple-Exempt (EEE) status: Contribution exempt, interest tax-free, maturity amount 100% tax-free. Deposit before 5th of month.',
    },
    {
      name: 'National Pension System (NPS Tier-1)',
      percentage: Math.round(taxSavingAndDebtPct * 0.25),
      monthlyAmount: Math.round(taxSavingAndDebtAmount * 0.25),
      recommendedHoldings: 'NPS Tier-1 (Active Choice: 75% Equity Scheme E, 25% Corp Debt Scheme C - HDFC/ICICI Pension Fund)',
      taxEfficiencyTip: 'Exclusive ₹50,000 deduction u/s 80CCD(1B) + up to 14% Basic salary deduction u/s 80CCD(2) under BOTH Old & New regimes. 60% lump-sum tax-free at 60.',
    },
    {
      name: 'Core Direct Equity & Index Funds',
      percentage: Math.round(equityPct * 0.70),
      monthlyAmount: Math.round(equityAmount * 0.70),
      recommendedHoldings: 'Nifty 50 Index Fund (UTI/HDFC), Parag Parikh Flexi Cap Fund, Nifty Next 50',
      taxEfficiencyTip: '12.5% LTCG after 12 months with ₹1.25 Lakhs tax-free threshold. Ideal long-term compounding vehicle.',
    },
    {
      name: 'High-Alpha / Mid & Small Cap Equity',
      percentage: Math.round(equityPct * 0.30),
      monthlyAmount: Math.round(equityAmount * 0.30),
      recommendedHoldings: 'Nifty Midcap 150 Index, Nippon India Small Cap Fund, Motilal Oswal Midcap',
      taxEfficiencyTip: 'Minimize portfolio turnover to avoid 20% STCG friction under Budget 2024 rules.',
    },
    {
      name: 'Global Equities / US Tech RSUs & SGB Gold',
      percentage: satellitePct,
      monthlyAmount: satelliteAmount,
      recommendedHoldings: profile.hasUSRSUs 
        ? 'US Tech RSUs (Alphabet/Microsoft/Meta) + Sovereign Gold Bonds (SGBs) / Gold ETF' 
        : 'Motilal Oswal Nasdaq 100 FoF + Sovereign Gold Bonds (Secondary Market)',
      taxEfficiencyTip: 'Report foreign RSUs in ITR-2 Schedule FA Table A3. SGBs held to 8-year maturity are 100% Capital Gains TAX FREE.',
    },
  ];

  // FIRE Calculation (28x of annual living expenses in future value)
  const yearsToRetirement = Math.max(1, profile.targetRetirementAge - profile.currentAge);
  const inflationRate = (profile.annualInflationPercent || 6.5) / 100;
  const portfolioReturn = (profile.expectedPortfolioReturnPercent || 12.0) / 100;

  const currentAnnualExpenses = mandatoryMonthlyExpenses * 12;
  const futureAnnualExpensesAtRetirement = currentAnnualExpenses * Math.pow(1 + inflationRate, yearsToRetirement);
  
  const fireCorpusRequired = Math.round(futureAnnualExpensesAtRetirement * 28);

  // Projected wealth compounding with SIP and existing net worth
  const monthlySIP = equityAmount + taxSavingAndDebtAmount + satelliteAmount;
  const monthlyRate = portfolioReturn / 12;
  const totalMonths = yearsToRetirement * 12;

  const futureValueOfSIP = monthlySIP * ((Math.pow(1 + monthlyRate, totalMonths) - 1) / monthlyRate) * (1 + monthlyRate);
  const futureValueOfExistingNetWorth = profile.existingNetWorth * Math.pow(1 + portfolioReturn, yearsToRetirement);
  const projectedCorpusAtRetirement = Math.round(futureValueOfSIP + futureValueOfExistingNetWorth);

  // Safe withdrawal rate (3.5% rule for India)
  const monthlySustainableWithdrawalPostRetirement = Math.round((projectedCorpusAtRetirement * 0.035) / 12);

  return {
    netMonthlyIncome,
    emergencyFundRequired: emergencyFundTarget,
    emergencyFundShortfall,
    monthlyAllocations: {
      livingExpenses: {
        amount: livingAmount,
        percentage: livingPct,
        rationale: 'Covers rent/EMI, utilities, groceries, health maintenance, and mandatory lifestyle commitments.',
      },
      emergencyReserve: {
        amount: emergencyAmount,
        percentage: emergencyAllocationPct,
        recommendedInstruments: ['ICICI Prudential Liquid Fund', 'Kotak Equity Arbitrage Fund', 'High-Yield Bank Sweeps'],
        rationale: 'Liquid reserve buffering 6 months of mandatory expenses with zero market volatility.',
      },
      shortTermDebtTaxSaver: {
        amount: taxSavingAndDebtAmount,
        percentage: taxSavingAndDebtPct,
        recommendedInstruments: ['ELSS Mutual Funds (Section 80C)', 'Public Provident Fund (PPF 7.1% EEE)', 'NPS Tier-1 (80CCD 1B & 2)'],
        rationale: 'Optimizes Indian tax deductions (80C, 80CCD) while building disciplined long-term compounding.',
      },
      longTermWealthEquity: {
        amount: equityAmount,
        percentage: equityPct,
        recommendedInstruments: ['Low-cost Nifty 50 Index', 'Flexi-Cap Multibagger funds', 'Direct bluechip compounders'],
        rationale: 'Core wealth generation engine targeting 12–14% CAGR over 7+ years to beat Indian CPI inflation.',
      },
      satelliteGoldAndDiversification: {
        amount: satelliteAmount,
        percentage: satellitePct,
        recommendedInstruments: ['Sovereign Gold Bonds (SGB)', 'US Tech Equities / ETFs', 'REITs (Commercial Real Estate)'],
        rationale: 'Geographic and asset-class hedge protecting against INR depreciation and domestic shocks.',
      },
    },
    assetClassDistribution,
    fireProjections: {
      fireCorpusRequired,
      projectedCorpusAtRetirement,
      yearsToFIRE: yearsToRetirement,
      monthlySustainableWithdrawalPostRetirement,
    },
  };
}
