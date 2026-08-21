import { 
  CapitalGainTransaction, 
  CapitalGainsSummary, 
  CapitalGainItemDetail,
  LossSetOffSummary,
  AdvanceTaxInstallment, 
  AssetCategory 
} from '../types';

// Official Cost Inflation Index (CII) Table notified by CBDT (Base Year 2001-02 = 100)
export const COST_INFLATION_INDEX_TABLE: Record<string, number> = {
  '2001-02': 100,
  '2002-03': 105,
  '2003-04': 109,
  '2004-05': 113,
  '2005-06': 117,
  '2006-07': 122,
  '2007-08': 129,
  '2008-09': 137,
  '2009-10': 148,
  '2010-11': 167,
  '2011-12': 184,
  '2012-13': 200,
  '2013-14': 220,
  '2014-15': 240,
  '2015-16': 254,
  '2016-17': 264,
  '2017-18': 272,
  '2018-19': 280,
  '2019-20': 289,
  '2020-21': 301,
  '2021-22': 317,
  '2022-23': 331,
  '2023-24': 348,
  '2024-25': 363,
  '2025-26': 377,
};

export function getFinancialYearFromDate(dateStr: string): string {
  if (!dateStr) return '2024-25';
  const d = new Date(dateStr);
  const month = d.getMonth() + 1; // 1-indexed
  const year = d.getFullYear();
  if (month >= 4) {
    return `${year}-${String(year + 1).slice(-2)}`;
  } else {
    return `${year - 1}-${String(year).slice(-2)}`;
  }
}

export function getCII(fy: string): number {
  return COST_INFLATION_INDEX_TABLE[fy] || 363;
}

export function calculateHoldingPeriodMonths(buyDateStr: string, sellDateStr: string): number {
  const buy = new Date(buyDateStr);
  const sell = new Date(sellDateStr);
  const diffTime = Math.abs(sell.getTime() - buy.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(1, Math.round(diffDays / 30.4375));
}

export function calculateCapitalGains(
  transactions: CapitalGainTransaction[],
  userIncomeSlabRate: number = 0.30 // default 30% for high earners
): CapitalGainsSummary {
  let rawSTCGGains = 0;
  let rawSTCGLosses = 0;
  let rawLTCGEquityGains = 0;
  let rawLTCGEquityLosses = 0;
  let rawLTCGOtherGains = 0;
  let rawLTCGOtherLosses = 0;
  let vdaTax = 0;

  const details: CapitalGainItemDetail[] = transactions.map(tx => {
    const holdingMonths = calculateHoldingPeriodMonths(tx.buyDate, tx.sellDate);
    const totalBuyCost = (tx.buyPrice * tx.quantity) + tx.transferExpenses;
    const totalSellValue = tx.sellPrice * tx.quantity;
    
    const buyFY = tx.buyCIIYear || getFinancialYearFromDate(tx.buyDate);
    const sellFY = tx.sellCIIYear || getFinancialYearFromDate(tx.sellDate);
    const ciiBuy = getCII(buyFY);
    const ciiSell = getCII(sellFY);
    const inflationFactor = ciiSell / ciiBuy;
    const indexedCost = Math.round(totalBuyCost * inflationFactor);

    let effectiveCost = totalBuyCost;
    let grandfatheringNote = '';
    let realEstateComparison: CapitalGainItemDetail['realEstateComparison'] = undefined;

    // 1. Grandfathering logic for listed equity & equity mutual funds (Section 112A as on 31 Jan 2018)
    const isEquityCategory = tx.category === 'indian_listed_equity' || tx.category === 'equity_mutual_fund';
    const isAcquiredBeforeFeb2018 = new Date(tx.buyDate) < new Date('2018-02-01') || tx.isGrandfathered;
    
    if (isEquityCategory && isAcquiredBeforeFeb2018 && tx.fmvAsOnJan2018 && tx.fmvAsOnJan2018 > 0) {
      const fmvTotal = tx.fmvAsOnJan2018 * tx.quantity;
      const step1LowerOfFmvAndSale = Math.min(fmvTotal, totalSellValue);
      const step2DeemedCost = Math.max(totalBuyCost, step1LowerOfFmvAndSale);
      effectiveCost = step2DeemedCost;
      const shieldedAmount = Math.max(0, step2DeemedCost - totalBuyCost);
      grandfatheringNote = `Section 112A Grandfathering applied: Cost adjusted to ₹${step2DeemedCost.toLocaleString('en-IN')} (shielded ₹${shieldedAmount.toLocaleString('en-IN')} of pre-Feb 2018 gains from tax).`;
    }

    let grossGain = totalSellValue - effectiveCost;
    let netGain = grossGain;
    let gainType: 'STCG' | 'LTCG' = 'STCG';
    let taxRate = 0;
    let taxPayable = 0;
    let specialRules = '';

    switch (tx.category) {
      case 'indian_listed_equity':
      case 'equity_mutual_fund': {
        // Holding threshold: 12 months for listed equity & equity mutual funds
        if (holdingMonths > 12) {
          gainType = 'LTCG';
          taxRate = 12.5; // Post Budget 2024 Section 112A
          specialRules = 'Budget 2024: 12.5% LTCG (u/s 112A) on aggregate gains exceeding ₹1.25 Lakhs annual exemption limit.';
          if (grossGain > 0) {
            rawLTCGEquityGains += grossGain;
          } else {
            rawLTCGEquityLosses += Math.abs(grossGain);
          }
        } else {
          gainType = 'STCG';
          taxRate = 20.0; // Post Budget 2024 Section 111A (was 15%)
          specialRules = 'Budget 2024: 20% flat STCG rate (u/s 111A) with Securities Transaction Tax (STT) paid.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * 0.20 * 1.04);
            rawSTCGGains += grossGain;
          } else {
            rawSTCGLosses += Math.abs(grossGain);
          }
        }
        break;
      }

      case 'us_equity_rsu':
      case 'unlisted_shares': {
        // Post Budget 2024 holding threshold for unlisted/foreign shares is 24 months
        if (holdingMonths > 24) {
          gainType = 'LTCG';
          taxRate = 12.5; // Section 112 without indexation
          specialRules = 'Budget 2024: 12.5% LTCG without indexation (u/s 112). Eligible for Foreign Tax Credit (DTAA Sec 90 / Form 67) on US WHT.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * 0.125 * 1.04);
            rawLTCGOtherGains += grossGain;
          } else {
            rawLTCGOtherLosses += Math.abs(grossGain);
          }
        } else {
          gainType = 'STCG';
          taxRate = userIncomeSlabRate * 100;
          specialRules = `Taxed as STCG at investor's income tax slab rate (${(userIncomeSlabRate * 100).toFixed(0)}% + cess).`;
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * userIncomeSlabRate * 1.04);
            rawSTCGGains += grossGain;
          } else {
            rawSTCGLosses += Math.abs(grossGain);
          }
        }
        break;
      }

      case 'real_estate': {
        // Holding threshold: 24 months for immovable property
        const isPreJuly2024Purchase = new Date(tx.buyDate) < new Date('2024-07-23') || tx.isGrandfathered;
        
        if (holdingMonths > 24) {
          gainType = 'LTCG';
          
          if (isPreJuly2024Purchase) {
            // Grandfathered choice under Budget 2024 Amendment for Resident Individuals/HUFs:
            // Option A: 12.5% without indexation
            const gainWithoutIndexation = Math.max(0, totalSellValue - totalBuyCost);
            const taxOptA = Math.round(gainWithoutIndexation * 0.125 * 1.04);

            // Option B: 20% with CII indexation
            const gainWithIndexation = Math.max(0, totalSellValue - indexedCost);
            const taxOptB = Math.round(gainWithIndexation * 0.20 * 1.04);

            const isWithIndexationBetter = taxOptB < taxOptA;
            const chosenOption = tx.realEstateGrandfatherChoice === 'without_indexation_12_5' 
              ? 'without_indexation' 
              : tx.realEstateGrandfatherChoice === 'with_indexation_20' 
                ? 'with_indexation' 
                : (isWithIndexationBetter ? 'with_indexation' : 'without_indexation');

            const finalTax = chosenOption === 'with_indexation' ? taxOptB : taxOptA;
            const finalGain = chosenOption === 'with_indexation' ? gainWithIndexation : gainWithoutIndexation;
            const finalCost = chosenOption === 'with_indexation' ? indexedCost : totalBuyCost;

            taxPayable = finalTax;
            taxRate = chosenOption === 'with_indexation' ? 20.0 : 12.5;
            effectiveCost = finalCost;
            netGain = totalSellValue - finalCost;

            realEstateComparison = {
              taxWithoutIndexation12_5: taxOptA,
              taxWithIndexation20: taxOptB,
              indexedCost,
              indexedGain: gainWithIndexation,
              recommendedOption: isWithIndexationBetter ? 'with_indexation' : 'without_indexation',
              taxSavedByChoice: Math.abs(taxOptA - taxOptB),
            };

            specialRules = `Grandfathered (Acquired before 23-Jul-2024): Choice between 12.5% without indexation (Tax: ₹${taxOptA.toLocaleString('en-IN')}) vs 20% with CII indexation (Tax: ₹${taxOptB.toLocaleString('en-IN')}). Applied: ${chosenOption === 'with_indexation' ? '20% with Indexation' : '12.5% without Indexation'}.`;
            grandfatheringNote = `CII Inflation Factor: ${inflationFactor.toFixed(3)}x (Buy FY ${buyFY}: CII ${ciiBuy} → Sell FY ${sellFY}: CII ${ciiSell}). Indexed Cost: ₹${indexedCost.toLocaleString('en-IN')}.`;

            if (finalGain > 0) {
              rawLTCGOtherGains += finalGain;
            } else {
              rawLTCGOtherLosses += Math.abs(finalGain);
            }
          } else {
            // Post July 23, 2024 purchase: Flat 12.5% without indexation
            taxRate = 12.5;
            specialRules = 'Post-Budget 2024: 12.5% LTCG without indexation.';
            if (grossGain > 0) {
              taxPayable = Math.round(grossGain * 0.125 * 1.04);
              rawLTCGOtherGains += grossGain;
            } else {
              rawLTCGOtherLosses += Math.abs(grossGain);
            }
          }
        } else {
          gainType = 'STCG';
          taxRate = userIncomeSlabRate * 100;
          specialRules = 'Held <= 24 months: Taxed as STCG at slab rates.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * userIncomeSlabRate * 1.04);
            rawSTCGGains += grossGain;
          } else {
            rawSTCGLosses += Math.abs(grossGain);
          }
        }
        break;
      }

      case 'debt_mutual_fund': {
        // Section 50AA: All gains on specified debt funds acquired on/after 1 April 2023 are STCG at slab rates
        const isPreApril2023 = new Date(tx.buyDate) < new Date('2023-04-01');
        if (isPreApril2023 && holdingMonths > 36) {
          gainType = 'LTCG';
          taxRate = 12.5;
          specialRules = 'Legacy debt fund acquired pre-April 2023 held >36 months: 12.5% LTCG.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * 0.125 * 1.04);
            rawLTCGOtherGains += grossGain;
          } else {
            rawLTCGOtherLosses += Math.abs(grossGain);
          }
        } else {
          gainType = 'STCG';
          taxRate = userIncomeSlabRate * 100;
          specialRules = 'Section 50AA: Taxed as STCG at normal income slab rate regardless of holding period.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * userIncomeSlabRate * 1.04);
            rawSTCGGains += grossGain;
          } else {
            rawSTCGLosses += Math.abs(grossGain);
          }
        }
        break;
      }

      case 'sovereign_gold_bond': {
        if (holdingMonths >= 96) { // 8 years RBI maturity
          gainType = 'LTCG';
          taxRate = 0;
          taxPayable = 0;
          specialRules = 'Section 47(viic): Sovereign Gold Bonds held to full RBI maturity (8 years) by an individual are 100% CAPITAL GAINS TAX-FREE.';
        } else if (holdingMonths > 12) {
          gainType = 'LTCG';
          taxRate = 12.5;
          specialRules = 'Secondary exchange sale held > 12 months: 12.5% LTCG without indexation.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * 0.125 * 1.04);
            rawLTCGOtherGains += grossGain;
          } else {
            rawLTCGOtherLosses += Math.abs(grossGain);
          }
        } else {
          gainType = 'STCG';
          taxRate = userIncomeSlabRate * 100;
          specialRules = 'Secondary market sale held <= 12 months: Taxed at slab rate.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * userIncomeSlabRate * 1.04);
            rawSTCGGains += grossGain;
          } else {
            rawSTCGLosses += Math.abs(grossGain);
          }
        }
        break;
      }

      case 'gold_etf_physical': {
        // Holding threshold: 24 months post Budget 2024
        if (holdingMonths > 24) {
          gainType = 'LTCG';
          taxRate = 12.5;
          specialRules = 'Budget 2024: 12.5% LTCG after 24 months holding period without indexation.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * 0.125 * 1.04);
            rawLTCGOtherGains += grossGain;
          } else {
            rawLTCGOtherLosses += Math.abs(grossGain);
          }
        } else {
          gainType = 'STCG';
          taxRate = userIncomeSlabRate * 100;
          specialRules = 'Held <= 24 months: Taxed at normal income slab rate.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * userIncomeSlabRate * 1.04);
            rawSTCGGains += grossGain;
          } else {
            rawSTCGLosses += Math.abs(grossGain);
          }
        }
        break;
      }

      case 'unlisted_bonds_debentures': {
        if (holdingMonths > 24) {
          gainType = 'LTCG';
          taxRate = 12.5;
          specialRules = 'Unlisted bonds/debentures held > 24 months: 12.5% LTCG.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * 0.125 * 1.04);
            rawLTCGOtherGains += grossGain;
          } else {
            rawLTCGOtherLosses += Math.abs(grossGain);
          }
        } else {
          gainType = 'STCG';
          taxRate = userIncomeSlabRate * 100;
          specialRules = 'Taxed at slab rate as STCG.';
          if (grossGain > 0) {
            taxPayable = Math.round(grossGain * userIncomeSlabRate * 1.04);
            rawSTCGGains += grossGain;
          } else {
            rawSTCGLosses += Math.abs(grossGain);
          }
        }
        break;
      }

      case 'crypto_vda': {
        gainType = 'STCG';
        taxRate = 30.0;
        specialRules = 'Section 115BBH: Flat 30% tax + 4% cess on Virtual Digital Assets. No deduction allowed except cost of acquisition. Loss cannot be set off against any income.';
        if (grossGain > 0) {
          taxPayable = Math.round(grossGain * 0.30 * 1.04);
          vdaTax += taxPayable;
        }
        break;
      }
    }

    return {
      id: tx.id,
      assetName: tx.assetName,
      category: tx.category,
      holdingMonths,
      gainType,
      grossGain,
      netGain,
      effectiveCost,
      indexedCost,
      inflationFactor,
      taxRate,
      taxPayable,
      specialRules,
      grandfatheringNote,
      realEstateComparison,
    };
  });

  // Schedule CFL: Loss Set-Off and Carry Forward Computation under Indian Tax Laws
  // Rule 1: STCL can be set off against both STCG and LTCG
  // Rule 2: LTCL can ONLY be set off against LTCG
  let remainingSTCL = rawSTCGLosses;
  let remainingSTCG = rawSTCGGains;
  let stclSetOffAgainstSTCG = Math.min(remainingSTCL, remainingSTCG);
  remainingSTCL -= stclSetOffAgainstSTCG;
  remainingSTCG -= stclSetOffAgainstSTCG;

  let totalLTCGGains = rawLTCGEquityGains + rawLTCGOtherGains;
  let totalLTCGLosses = rawLTCGEquityLosses + rawLTCGOtherLosses;

  // LTCL set off against LTCG
  let ltclSetOffAgainstLTCG = Math.min(totalLTCGLosses, totalLTCGGains);
  let remainingLTCL = totalLTCGLosses - ltclSetOffAgainstLTCG;
  let remainingLTCG = totalLTCGGains - ltclSetOffAgainstLTCG;

  // Remaining STCL set off against remaining LTCG
  let stclSetOffAgainstLTCG = Math.min(remainingSTCL, remainingLTCG);
  remainingSTCL -= stclSetOffAgainstLTCG;
  remainingLTCG -= stclSetOffAgainstLTCG;

  const lossSetOffSummary: LossSetOffSummary = {
    stclIncurred: rawSTCGLosses,
    ltclIncurred: totalLTCGLosses,
    stclSetOffAgainstSTCG,
    stclSetOffAgainstLTCG,
    ltclSetOffAgainstLTCG,
    unabsorbedSTCLCarryForward: remainingSTCL,
    unabsorbedLTCLCarryForward: remainingLTCL,
    netTaxableSTCG: remainingSTCG,
    netTaxableLTCG: remainingLTCG,
  };

  // Section 112A aggregate exemption calculation (₹1,25,000 limit)
  const ltcgExemptionLimit = 125000;
  const netLTCGEquityAfterLosses = Math.max(0, rawLTCGEquityGains - (totalLTCGLosses + stclSetOffAgainstLTCG) * (rawLTCGEquityGains / (totalLTCGGains || 1)));
  const ltcgExemptionApplied = Math.min(ltcgExemptionLimit, Math.max(0, netLTCGEquityAfterLosses));
  const ltcgEquityTaxable = Math.max(0, netLTCGEquityAfterLosses - ltcgExemptionApplied);
  const ltcgEquityTax = Math.round(ltcgEquityTaxable * 0.125 * 1.04);

  // Other LTCG tax (12.5% or 20% on real estate / unlisted)
  const netLTCGOtherAfterLosses = Math.max(0, rawLTCGOtherGains - (totalLTCGLosses + stclSetOffAgainstLTCG) * (rawLTCGOtherGains / (totalLTCGGains || 1)));
  const ltcgOtherTax = Math.round(netLTCGOtherAfterLosses * 0.125 * 1.04);

  // STCG tax after loss set-off (20% on equity STCG, slab on other STCG)
  const stcgTax = Math.round(remainingSTCG * 0.20 * 1.04);
  const ltcgTotal = totalLTCGGains;
  const ltcgTax = ltcgEquityTax + ltcgOtherTax;
  const totalCapitalGainsTax = stcgTax + ltcgTax + vdaTax;
  const totalGains = rawSTCGGains + totalLTCGGains;
  const effectiveTaxRate = totalGains > 0 ? (totalCapitalGainsTax / totalGains) * 100 : 0;

  return {
    stcgTotal: rawSTCGGains,
    stcgTax,
    ltcgTotal,
    ltcgExemptionApplied,
    ltcgTaxable: ltcgEquityTaxable + netLTCGOtherAfterLosses,
    ltcgTax,
    vdaTax,
    totalCapitalGainsTax,
    effectiveTaxRate,
    lossSetOffSummary,
    details,
  };
}

export function calculateAdvanceTax(
  estimatedAnnualTaxLiability: number,
  tdsAlreadyDeducted: number,
  paidInstallments: { q1: number; q2: number; q3: number; q4: number }
): AdvanceTaxInstallment[] {
  const netTaxPayable = Math.max(0, estimatedAnnualTaxLiability - tdsAlreadyDeducted);
  const isAdvanceTaxApplicable = netTaxPayable >= 10000;

  const schedule = [
    { quarter: 'Q1 (Apr - Jun)', dueDate: '15th June', cumulativePct: 0.15, paid: paidInstallments.q1 },
    { quarter: 'Q2 (Jul - Sep)', dueDate: '15th September', cumulativePct: 0.45, paid: paidInstallments.q1 + paidInstallments.q2 },
    { quarter: 'Q3 (Oct - Dec)', dueDate: '15th December', cumulativePct: 0.75, paid: paidInstallments.q1 + paidInstallments.q2 + paidInstallments.q3 },
    { quarter: 'Q4 (Jan - Mar)', dueDate: '15th March', cumulativePct: 1.00, paid: paidInstallments.q1 + paidInstallments.q2 + paidInstallments.q3 + paidInstallments.q4 },
  ];

  return schedule.map((item, idx) => {
    const expectedTaxDue = isAdvanceTaxApplicable ? Math.round(netTaxPayable * item.cumulativePct) : 0;
    const paidAmount = item.paid;
    const shortfall = Math.max(0, expectedTaxDue - paidAmount);
    
    // Interest u/s 234C: 1% per month for 3 months for Q1, Q2, Q3; 1% for 1 month for Q4
    const monthsMultiplier = idx === 3 ? 1 : 3;
    const interest234C = shortfall > 0 ? Math.round(shortfall * 0.01 * monthsMultiplier) : 0;

    return {
      quarter: item.quarter,
      dueDate: item.dueDate,
      percentageCumulative: item.cumulativePct * 100,
      expectedTaxDue,
      paidAmount,
      shortfall,
      interest234C,
    };
  });
}
