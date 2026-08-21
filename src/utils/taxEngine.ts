import { SalaryBreakdown, TaxDeductions, TaxCalculationResult, TaxRegime } from '../types';

export function calculateHRAExemption(
  basicSalary: number,
  hraReceived: number,
  rentPaidAnnual: number,
  isMetro: boolean
): number {
  if (rentPaidAnnual <= 0 || hraReceived <= 0) return 0;
  
  const excessRent = Math.max(0, rentPaidAnnual - 0.10 * basicSalary);
  const salaryLimit = (isMetro ? 0.50 : 0.40) * basicSalary;
  
  return Math.min(hraReceived, excessRent, salaryLimit);
}

export function calculateNewRegimeTax(
  salary: SalaryBreakdown,
  deductions: TaxDeductions
): TaxCalculationResult {
  const grossIncome = salary.ctcAnnual;
  const standardDeduction = 75000; // FY 2024-25 / 2025-26 Budget
  
  // Employer NPS u/s 80CCD(2) is allowed in New Regime (up to 14% of Basic for govt/pvt in new rules, capped at 14% max)
  const maxEmployerNPS = Math.min(deductions.section80CCD_2, 0.14 * salary.basicSalary);
  const totalExemptions = 0; // HRA & LTA not allowed in New Regime
  const grossTotalIncome = Math.max(0, grossIncome - standardDeduction);
  
  const totalDeductionsChapterVIA = maxEmployerNPS;
  const netTaxableIncome = Math.max(0, grossTotalIncome - totalDeductionsChapterVIA);
  
  // New Slabs under 115BAC
  // 0 - 3,00,000 : Nil
  // 3,00,001 - 7,00,000 : 5%
  // 7,00,001 - 10,00,000 : 10%
  // 10,00,001 - 12,00,000 : 15%
  // 12,00,001 - 15,00,000 : 20%
  // Above 15,00,000 : 30%
  const slabs = [
    { bracket: '₹0 - ₹3,00,000', min: 0, max: 300000, rate: 0 },
    { bracket: '₹3,00,001 - ₹7,00,000', min: 300000, max: 700000, rate: 0.05 },
    { bracket: '₹7,00,001 - ₹10,00,000', min: 700000, max: 1000000, rate: 0.10 },
    { bracket: '₹10,00,001 - ₹12,00,000', min: 1000000, max: 1200000, rate: 0.15 },
    { bracket: '₹12,00,001 - ₹15,00,000', min: 1200000, max: 1500000, rate: 0.20 },
    { bracket: 'Above ₹15,00,000', min: 1500000, max: Infinity, rate: 0.30 },
  ];

  let baseTax = 0;
  const slabBreakdown = slabs.map(slab => {
    let taxableInSlab = 0;
    if (netTaxableIncome > slab.min) {
      taxableInSlab = Math.min(netTaxableIncome, slab.max) - slab.min;
    }
    const tax = taxableInSlab * slab.rate;
    baseTax += tax;
    return {
      bracket: slab.bracket,
      rate: slab.rate * 100,
      taxableAmountInSlab: taxableInSlab,
      tax,
    };
  });

  // Section 87A Rebate in New Regime (Income up to ₹7,00,000 has 100% rebate max ₹25,000)
  let rebate87A = 0;
  if (netTaxableIncome <= 700000) {
    rebate87A = baseTax;
  } else {
    // Marginal relief for income marginally above 7 Lakhs
    const excessIncomeOver7L = netTaxableIncome - 700000;
    if (baseTax > excessIncomeOver7L && netTaxableIncome < 727778) {
      rebate87A = baseTax - excessIncomeOver7L;
    }
  }

  const taxAfterRebate = Math.max(0, baseTax - rebate87A);

  // Surcharge for New Regime (Max 25%)
  let surchargeRate = 0;
  if (netTaxableIncome > 20000000) {
    surchargeRate = 0.25;
  } else if (netTaxableIncome > 10000000) {
    surchargeRate = 0.15;
  } else if (netTaxableIncome > 5000000) {
    surchargeRate = 0.10;
  }

  const surcharge = taxAfterRebate * surchargeRate;
  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalTaxLiability = Math.round(taxAfterRebate + surcharge + cess);
  const effectiveTaxRate = grossIncome > 0 ? (totalTaxLiability / grossIncome) * 100 : 0;

  // Monthly breakdown
  const monthlyTDS = Math.round(totalTaxLiability / 12);
  const monthlyEPF = salary.employeePF > 0 ? Math.round(salary.employeePF / 12) : Math.round(Math.min(salary.basicSalary * 0.12, salary.basicSalary) / 12);
  const monthlyProfessionalTax = Math.round(salary.professionalTax / 12);
  const monthlyGross = grossIncome / 12;
  const monthlyInHand = Math.round(monthlyGross - monthlyTDS - monthlyEPF - monthlyProfessionalTax);
  const annualInHand = monthlyInHand * 12;

  return {
    regime: 'new',
    grossIncome,
    standardDeduction,
    hraExemption: 0,
    totalExemptions: 0,
    grossTotalIncome,
    totalDeductionsChapterVIA,
    netTaxableIncome,
    baseTax,
    rebate87A,
    taxAfterRebate,
    surcharge,
    surchargeRate: surchargeRate * 100,
    cess,
    totalTaxLiability,
    effectiveTaxRate,
    monthlyInHand,
    annualInHand,
    monthlyTDS,
    monthlyEPF,
    monthlyProfessionalTax,
    slabBreakdown,
  };
}

export function calculateOldRegimeTax(
  salary: SalaryBreakdown,
  deductions: TaxDeductions
): TaxCalculationResult {
  const grossIncome = salary.ctcAnnual;
  const standardDeduction = 50000;
  
  // HRA exemption
  const hraExemption = calculateHRAExemption(
    salary.basicSalary,
    salary.hraReceived,
    salary.rentPaidAnnual,
    salary.isMetroCity
  );
  
  const ltaExemption = Math.min(salary.ltaReceived, 0); // or actual if claimed
  const totalExemptions = hraExemption + ltaExemption;
  
  const grossTotalIncome = Math.max(0, grossIncome - standardDeduction - totalExemptions);

  // Chapter VI-A Deductions
  const sec80C = Math.min(150000, deductions.section80C + salary.employeePF);
  const sec80D_Self = Math.min(25000, deductions.section80D_Self);
  const sec80D_Parents = Math.min(50000, deductions.section80D_Parents);
  const sec80CCD_1B = Math.min(50000, deductions.section80CCD_1B);
  const sec80CCD_2 = Math.min(deductions.section80CCD_2, 0.10 * salary.basicSalary);
  const sec24b = Math.min(200000, deductions.section24b_HomeLoan);
  const sec80E = deductions.section80E_EducationLoan;
  const sec80TTA = Math.min(10000, deductions.section80TTA);
  const sec80G = deductions.section80G_Donations;
  const other = deductions.otherDeductions;

  const totalDeductionsChapterVIA = 
    sec80C + 
    sec80D_Self + 
    sec80D_Parents + 
    sec80CCD_1B + 
    sec80CCD_2 + 
    sec24b + 
    sec80E + 
    sec80TTA + 
    sec80G + 
    other;

  const netTaxableIncome = Math.max(0, grossTotalIncome - totalDeductionsChapterVIA);

  // Old Slabs
  // 0 - 2,50,000 : Nil
  // 2,50,001 - 5,00,000 : 5%
  // 5,00,001 - 10,00,000 : 20%
  // Above 10,00,000 : 30%
  const slabs = [
    { bracket: '₹0 - ₹2,50,000', min: 0, max: 250000, rate: 0 },
    { bracket: '₹2,50,001 - ₹5,00,000', min: 250000, max: 500000, rate: 0.05 },
    { bracket: '₹5,00,001 - ₹10,00,000', min: 500000, max: 1000000, rate: 0.20 },
    { bracket: 'Above ₹10,00,000', min: 1000000, max: Infinity, rate: 0.30 },
  ];

  let baseTax = 0;
  const slabBreakdown = slabs.map(slab => {
    let taxableInSlab = 0;
    if (netTaxableIncome > slab.min) {
      taxableInSlab = Math.min(netTaxableIncome, slab.max) - slab.min;
    }
    const tax = taxableInSlab * slab.rate;
    baseTax += tax;
    return {
      bracket: slab.bracket,
      rate: slab.rate * 100,
      taxableAmountInSlab: taxableInSlab,
      tax,
    };
  });

  // Section 87A Rebate in Old Regime (Income up to ₹5,00,000 gets max ₹12,500 rebate)
  let rebate87A = 0;
  if (netTaxableIncome <= 500000) {
    rebate87A = Math.min(baseTax, 12500);
  }

  const taxAfterRebate = Math.max(0, baseTax - rebate87A);

  // Surcharge for Old Regime
  let surchargeRate = 0;
  if (netTaxableIncome > 50000000) {
    surchargeRate = 0.37;
  } else if (netTaxableIncome > 20000000) {
    surchargeRate = 0.25;
  } else if (netTaxableIncome > 10000000) {
    surchargeRate = 0.15;
  } else if (netTaxableIncome > 5000000) {
    surchargeRate = 0.10;
  }

  const surcharge = taxAfterRebate * surchargeRate;
  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalTaxLiability = Math.round(taxAfterRebate + surcharge + cess);
  const effectiveTaxRate = grossIncome > 0 ? (totalTaxLiability / grossIncome) * 100 : 0;

  // Monthly breakdown
  const monthlyTDS = Math.round(totalTaxLiability / 12);
  const monthlyEPF = salary.employeePF > 0 ? Math.round(salary.employeePF / 12) : Math.round(Math.min(salary.basicSalary * 0.12, salary.basicSalary) / 12);
  const monthlyProfessionalTax = Math.round(salary.professionalTax / 12);
  const monthlyGross = grossIncome / 12;
  const monthlyInHand = Math.round(monthlyGross - monthlyTDS - monthlyEPF - monthlyProfessionalTax);
  const annualInHand = monthlyInHand * 12;

  return {
    regime: 'old',
    grossIncome,
    standardDeduction,
    hraExemption,
    totalExemptions,
    grossTotalIncome,
    totalDeductionsChapterVIA,
    netTaxableIncome,
    baseTax,
    rebate87A,
    taxAfterRebate,
    surcharge,
    surchargeRate: surchargeRate * 100,
    cess,
    totalTaxLiability,
    effectiveTaxRate,
    monthlyInHand,
    annualInHand,
    monthlyTDS,
    monthlyEPF,
    monthlyProfessionalTax,
    slabBreakdown,
  };
}

export function formatINR(amount: number): string {
  if (isNaN(amount)) return '₹0';
  const isNegative = amount < 0;
  const absAmount = Math.round(Math.abs(amount));
  
  const str = absAmount.toString();
  let result = '';
  if (str.length <= 3) {
    result = str;
  } else {
    const lastThree = str.substring(str.length - 3);
    const otherNumbers = str.substring(0, str.length - 3);
    result = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
  }
  return (isNegative ? '-₹' : '₹') + result;
}

export function formatLakhsCr(amount: number): string {
  if (Math.abs(amount) >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (Math.abs(amount) >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} L`;
  }
  return formatINR(amount);
}
