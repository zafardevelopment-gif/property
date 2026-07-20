export interface EmiResult {
  emi: number;
  totalInterest: number;
  totalPayable: number;
}

/**
 * Standard reducing-balance EMI formula: EMI = P * r * (1+r)^n / ((1+r)^n - 1)
 * where r is the monthly rate and n the number of monthly instalments.
 */
export function calculateEmi(
  principal: number,
  annualRatePercent: number,
  years: number
): EmiResult {
  if (principal <= 0 || annualRatePercent <= 0 || years <= 0) {
    return { emi: 0, totalInterest: 0, totalPayable: 0 };
  }

  const monthlyRate = annualRatePercent / 1200;
  const months = years * 12;
  const factor = Math.pow(1 + monthlyRate, months);
  const emi = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayable = emi * months;
  const totalInterest = totalPayable - principal;

  return {
    emi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable),
  };
}
