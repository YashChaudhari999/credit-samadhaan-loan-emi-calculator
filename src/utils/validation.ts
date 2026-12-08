import {
  DEFAULT_INTEREST_RATE,
  DEFAULT_LOAN_AMOUNT,
  DEFAULT_TENURE_UNIT,
  DEFAULT_TENURE_VALUE,
  MAX_INTEREST_RATE,
  MAX_LOAN_AMOUNT,
  MAX_TENURE_MONTHS,
  MAX_TENURE_YEARS,
  MIN_INTEREST_RATE,
  MIN_LOAN_AMOUNT,
  MIN_TENURE_MONTHS,
  MIN_TENURE_YEARS,
  type CalculatorFormState,
  type CalculatorValidationResult,
  type FieldValidationResult,
  type TenureUnit,
} from "../types/calculator";
import { formatIndianNumber, parseLoanAmountString } from "./currency";
import { convertTenureToMonths } from "./emi";

const DECIMAL_NUMBER_PATTERN = /^-?(?:\d+(?:\.\d+)?|\.\d+)$/;
const INTEGER_PATTERN = /^-?\d+$/;
const DECIMAL_WITH_FRACTION_PATTERN = /^-?\d*\.\d+$/;

export function createDefaultFormState(): CalculatorFormState {
  return {
    loanAmount: formatIndianNumber(DEFAULT_LOAN_AMOUNT),
    annualRate: String(DEFAULT_INTEREST_RATE),
    tenure: String(DEFAULT_TENURE_VALUE),
    tenureUnit: DEFAULT_TENURE_UNIT,
  };
}

export function getLoanAmountStep(amount: number, direction: 1 | -1): number {
  if (amount < 100_000 || (amount === 100_000 && direction === -1)) {
    return 5_000;
  }
  if (amount < 2_500_000 || (amount === 2_500_000 && direction === -1)) {
    return 25_000;
  }
  if (amount < 10_000_000 || (amount === 10_000_000 && direction === -1)) {
    return 100_000;
  }
  return 500_000;
}

export function validateLoanAmount(
  raw: string
): FieldValidationResult<number> {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return {
      isValid: false,
      value: null,
      error: "Loan amount is required.",
    };
  }

  const parsed = parseLoanAmountString(trimmed);
  if (parsed === null) {
    return {
      isValid: false,
      value: null,
      error: "Enter a valid numeric loan amount (e.g., 5,00,000).",
    };
  }

  if (parsed < 0) {
    return {
      isValid: false,
      value: null,
      error: "Loan amount cannot be negative. Minimum amount is ₹1,000.",
    };
  }

  if (parsed < MIN_LOAN_AMOUNT) {
    return {
      isValid: false,
      value: null,
      error: "Loan amount must be at least ₹1,000.",
    };
  }

  if (parsed > MAX_LOAN_AMOUNT) {
    return {
      isValid: false,
      value: null,
      error: "Loan amount cannot exceed ₹10,00,00,000 (₹10 crore).",
    };
  }

  return {
    isValid: true,
    value: parsed,
    error: null,
  };
}

export function validateInterestRate(
  raw: string
): FieldValidationResult<number> {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return {
      isValid: false,
      value: null,
      error: "Annual interest rate is required.",
    };
  }

  if (!DECIMAL_NUMBER_PATTERN.test(trimmed)) {
    return {
      isValid: false,
      value: null,
      error: "Enter a valid numeric interest rate between 0% and 36%.",
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed)) {
    return {
      isValid: false,
      value: null,
      error: "Enter a valid numeric interest rate between 0% and 36%.",
    };
  }

  const normalized = parsed === 0 ? 0 : parsed;

  if (normalized < MIN_INTEREST_RATE) {
    return {
      isValid: false,
      value: null,
      error: "Interest rate cannot be negative. Enter between 0% and 36%.",
    };
  }

  if (normalized > MAX_INTEREST_RATE) {
    return {
      isValid: false,
      value: null,
      error: "Interest rate cannot exceed 36% per annum.",
    };
  }

  return {
    isValid: true,
    value: normalized,
    error: null,
  };
}

export function validateTenure(
  raw: string,
  unit: TenureUnit
): FieldValidationResult<number> {
  const trimmed = raw.trim();
  if (trimmed === "") {
    return {
      isValid: false,
      value: null,
      error: "Loan tenure is required.",
    };
  }

  if (!INTEGER_PATTERN.test(trimmed)) {
    if (DECIMAL_WITH_FRACTION_PATTERN.test(trimmed)) {
      return {
        isValid: false,
        value: null,
        error: "Loan tenure must be a positive whole number.",
      };
    }

    return {
      isValid: false,
      value: null,
      error: "Enter a valid whole number for loan tenure.",
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) {
    return {
      isValid: false,
      value: null,
      error: "Enter a valid whole number for loan tenure.",
    };
  }

  if (parsed <= 0) {
    return {
      isValid: false,
      value: null,
      error:
        unit === "years"
          ? "Loan tenure must be at least 1 year."
          : "Loan tenure must be at least 1 month.",
    };
  }

  if (unit === "years" && parsed > MAX_TENURE_YEARS) {
    return {
      isValid: false,
      value: null,
      error: `Loan tenure in years must be between ${MIN_TENURE_YEARS} and ${MAX_TENURE_YEARS} years.`,
    };
  }

  if (unit === "months" && parsed > MAX_TENURE_MONTHS) {
    return {
      isValid: false,
      value: null,
      error: `Loan tenure in months must be between ${MIN_TENURE_MONTHS} and ${MAX_TENURE_MONTHS} months.`,
    };
  }

  const effectiveMonths = convertTenureToMonths(parsed, unit);
  if (effectiveMonths < MIN_TENURE_MONTHS || effectiveMonths > MAX_TENURE_MONTHS) {
    return {
      isValid: false,
      value: null,
      error: "Effective loan tenure cannot exceed 360 months (30 years).",
    };
  }

  return {
    isValid: true,
    value: parsed,
    error: null,
  };
}

export function validateCalculatorInputs(
  state: CalculatorFormState
): CalculatorValidationResult {
  const loanAmount = validateLoanAmount(state.loanAmount);
  const annualRate = validateInterestRate(state.annualRate);
  const tenure = validateTenure(state.tenure, state.tenureUnit);

  const tenureMonths =
    tenure.isValid && tenure.value !== null
      ? convertTenureToMonths(tenure.value, state.tenureUnit)
      : null;

  const isEffectiveTenureValid =
    tenureMonths !== null &&
    tenureMonths >= MIN_TENURE_MONTHS &&
    tenureMonths <= MAX_TENURE_MONTHS;

  return {
    isValid:
      loanAmount.isValid &&
      annualRate.isValid &&
      tenure.isValid &&
      isEffectiveTenureValid,
    loanAmount,
    annualRate,
    tenure,
    tenureMonths: isEffectiveTenureValid ? tenureMonths : null,
  };
}
