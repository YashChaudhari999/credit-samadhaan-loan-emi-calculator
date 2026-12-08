export type TenureUnit = "years" | "months";

export interface CalculatorFormState {
  loanAmount: string;
  annualRate: string;
  tenure: string;
  tenureUnit: TenureUnit;
}

export interface FieldValidationResult<T> {
  isValid: boolean;
  value: T | null;
  error: string | null;
}

export interface CalculatorValidationResult {
  isValid: boolean;
  loanAmount: FieldValidationResult<number>;
  annualRate: FieldValidationResult<number>;
  tenure: FieldValidationResult<number>;
  tenureMonths: number | null;
}

export interface EmiCalculationInput {
  principal: number;
  annualRate: number;
  tenureMonths: number;
}

export interface EmiCalculationResult {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
  principal: number;
  annualRate: number;
  tenureMonths: number;
}

export interface AmortizationYearRow {
  year: number;
  monthsInPeriod: number;
  openingBalance: number;
  principalPaid: number;
  interestPaid: number;
  closingBalance: number;
}

export const MIN_LOAN_AMOUNT = 1_000;
export const MAX_LOAN_AMOUNT = 100_000_000; // ₹10 crore (10,00,00,000)
export const DEFAULT_LOAN_AMOUNT = 500_000; // ₹5,00,000

export const MIN_INTEREST_RATE = 0;
export const MAX_INTEREST_RATE = 36;
export const DEFAULT_INTEREST_RATE = 8.5;

export const MIN_TENURE_MONTHS = 1;
export const MAX_TENURE_MONTHS = 360;
export const MIN_TENURE_YEARS = 1;
export const MAX_TENURE_YEARS = 30;
export const DEFAULT_TENURE_VALUE = 5;
export const DEFAULT_TENURE_UNIT: TenureUnit = "years";
