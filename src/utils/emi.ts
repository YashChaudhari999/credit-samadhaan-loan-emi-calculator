import type {
  AmortizationYearRow,
  EmiCalculationInput,
  EmiCalculationResult,
  TenureUnit,
} from "../types/calculator";

/**
 * Converts a loan tenure in years or months into total months.
 */
export function convertTenureToMonths(tenure: number, unit: TenureUnit): number {
  if (!Number.isFinite(tenure)) {
    throw new RangeError("Loan tenure must be a finite number.");
  }

  return unit === "years" ? tenure * 12 : tenure;
}

/**
 * Calculates fixed-rate reducing-balance loan EMI, total interest payable,
 * and total repayment amount while retaining full floating-point precision
 * internally.
 *
 * Formula: EMI = P * r * (1 + r)^n / ((1 + r)^n - 1)
 * Zero-rate fallback: EMI = P / n
 */
export function calculateEmi({
  principal,
  annualRate,
  tenureMonths,
}: EmiCalculationInput): EmiCalculationResult {
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new RangeError("Principal loan amount must be a positive finite number.");
  }

  if (!Number.isFinite(annualRate) || annualRate < 0) {
    throw new RangeError(
      "Annual interest rate must be zero or a positive finite number."
    );
  }

  if (
    !Number.isFinite(tenureMonths) ||
    !Number.isInteger(tenureMonths) ||
    tenureMonths < 1
  ) {
    throw new RangeError(
      "Loan tenure in months must be a positive whole number."
    );
  }

  if (annualRate === 0) {
    const monthlyEmi = principal / tenureMonths;
    const totalPayment = monthlyEmi * tenureMonths;
    const totalInterest = Math.max(0, totalPayment - principal);

    return {
      monthlyEmi,
      totalInterest,
      totalPayment,
      principal,
      annualRate: 0,
      tenureMonths,
    };
  }

  const monthlyRate = annualRate / 12 / 100;
  // Compute (1 + r)^n - 1 using expm1(n * log1p(r)) to preserve accuracy for small rates.
  const compoundMinusOne = Math.expm1(tenureMonths * Math.log1p(monthlyRate));
  const compoundFactor = 1 + compoundMinusOne;
  const monthlyEmi =
    (principal * monthlyRate * compoundFactor) / compoundMinusOne;
  const totalPayment = monthlyEmi * tenureMonths;
  const totalInterest = Math.max(0, totalPayment - principal);

  if (
    !Number.isFinite(monthlyEmi) ||
    !Number.isFinite(totalPayment) ||
    !Number.isFinite(totalInterest)
  ) {
    throw new Error("Calculation produced an invalid non-finite result.");
  }

  return {
    monthlyEmi,
    totalInterest,
    totalPayment,
    principal,
    annualRate,
    tenureMonths,
  };
}

/**
 * Generates an annual reducing-balance amortization summary using full internal
 * precision across every monthly instalment.
 */
export function calculateAmortizationSchedule(
  input: EmiCalculationInput
): AmortizationYearRow[] {
  const { monthlyEmi, principal, annualRate, tenureMonths } =
    calculateEmi(input);
  const monthlyRate = annualRate === 0 ? 0 : annualRate / 12 / 100;

  const schedule: AmortizationYearRow[] = [];
  let balance = principal;
  let periodOpening = principal;
  let periodPrincipal = 0;
  let periodInterest = 0;
  let monthsInPeriod = 0;

  for (let month = 1; month <= tenureMonths; month++) {
    const interestForMonth = monthlyRate === 0 ? 0 : balance * monthlyRate;
    const principalForMonth =
      month === tenureMonths ? balance : monthlyEmi - interestForMonth;
    const nextBalance =
      month === tenureMonths ? 0 : Math.max(0, balance - principalForMonth);

    periodInterest += interestForMonth;
    periodPrincipal += principalForMonth;
    monthsInPeriod += 1;
    balance = nextBalance;

    if (month % 12 === 0 || month === tenureMonths) {
      schedule.push({
        year: Math.ceil(month / 12),
        monthsInPeriod,
        openingBalance: periodOpening,
        principalPaid: periodPrincipal,
        interestPaid: periodInterest,
        closingBalance: nextBalance,
      });

      periodOpening = nextBalance;
      periodPrincipal = 0;
      periodInterest = 0;
      monthsInPeriod = 0;
    }
  }

  return schedule;
}
