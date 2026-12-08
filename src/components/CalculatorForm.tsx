import { AlertCircle, Minus, Plus, RotateCcw } from "lucide-react";
import {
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
  type TenureUnit,
} from "../types/calculator";
import { formatIndianMagnitude, formatIndianNumber } from "../utils/currency";
import { convertTenureToMonths } from "../utils/emi";
import { getLoanAmountStep } from "../utils/validation";

interface CalculatorFormProps {
  formState: CalculatorFormState;
  validation: CalculatorValidationResult;
  onLoanAmountChange: (value: string) => void;
  onLoanAmountFocus: () => void;
  onLoanAmountBlur: () => void;
  onLoanAmountStep: (direction: 1 | -1) => void;
  onAnnualRateChange: (value: string) => void;
  onAnnualRateStep: (direction: 1 | -1) => void;
  onTenureChange: (value: string) => void;
  onTenureUnitChange: (unit: TenureUnit) => void;
  onTenureStep: (direction: 1 | -1) => void;
  onReset: () => void;
}

function formatMonthsToYearsText(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12);
  const remainingMonths = totalMonths % 12;
  if (years === 0) {
    return `${totalMonths} ${totalMonths === 1 ? "month" : "months"}`;
  }
  const yearsLabel = `${years} ${years === 1 ? "year" : "years"}`;
  if (remainingMonths === 0) {
    return yearsLabel;
  }
  const monthsLabel = `${remainingMonths} ${
    remainingMonths === 1 ? "month" : "months"
  }`;
  return `${yearsLabel} ${monthsLabel}`;
}

export function CalculatorForm({
  formState,
  validation,
  onLoanAmountChange,
  onLoanAmountFocus,
  onLoanAmountBlur,
  onLoanAmountStep,
  onAnnualRateChange,
  onAnnualRateStep,
  onTenureChange,
  onTenureUnitChange,
  onTenureStep,
  onReset,
}: CalculatorFormProps) {
  const loanMagnitude =
    validation.loanAmount.isValid && validation.loanAmount.value !== null
      ? formatIndianMagnitude(validation.loanAmount.value)
      : "";

  const isAmountAtMin =
    validation.loanAmount.isValid &&
    validation.loanAmount.value !== null &&
    validation.loanAmount.value <= MIN_LOAN_AMOUNT;
  const isAmountAtMax =
    validation.loanAmount.isValid &&
    validation.loanAmount.value !== null &&
    validation.loanAmount.value >= MAX_LOAN_AMOUNT;

  const isRateAtMin =
    validation.annualRate.isValid &&
    validation.annualRate.value !== null &&
    validation.annualRate.value <= MIN_INTEREST_RATE;
  const isRateAtMax =
    validation.annualRate.isValid &&
    validation.annualRate.value !== null &&
    validation.annualRate.value >= MAX_INTEREST_RATE;

  const maxTenureForUnit =
    formState.tenureUnit === "years" ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;
  const minTenureForUnit =
    formState.tenureUnit === "years" ? MIN_TENURE_YEARS : MIN_TENURE_MONTHS;

  const isTenureAtMin =
    validation.tenure.isValid &&
    validation.tenure.value !== null &&
    validation.tenure.value <= minTenureForUnit;
  const isTenureAtMax =
    validation.tenure.isValid &&
    validation.tenure.value !== null &&
    validation.tenure.value >= maxTenureForUnit;

  const decreaseAmountStep =
    validation.loanAmount.isValid && validation.loanAmount.value !== null
      ? getLoanAmountStep(validation.loanAmount.value, -1)
      : 25_000;
  const increaseAmountStep =
    validation.loanAmount.isValid && validation.loanAmount.value !== null
      ? getLoanAmountStep(validation.loanAmount.value, 1)
      : 25_000;
  const tenureUnitSingular =
    formState.tenureUnit === "years" ? "year" : "month";

  const loanAmountDescribedBy = validation.loanAmount.error
    ? "loan-amount-hint loan-amount-error"
    : "loan-amount-hint";

  const interestRateDescribedBy = validation.annualRate.error
    ? "interest-rate-hint interest-rate-error"
    : "interest-rate-hint";

  const tenureDescribedBy = validation.tenure.error
    ? "loan-tenure-hint loan-tenure-error"
    : "loan-tenure-hint";

  const getTenureHint = (): string => {
    const baseRange =
      formState.tenureUnit === "years"
        ? "1 to 30 years (max 360 months)"
        : "1 to 360 months (max 30 years)";

    if (!validation.tenure.isValid || validation.tenure.value === null) {
      return baseRange;
    }

    const totalMonths = convertTenureToMonths(
      validation.tenure.value,
      formState.tenureUnit
    );

    if (formState.tenureUnit === "years") {
      return `${baseRange} · ${totalMonths} months total`;
    }

    if (totalMonths >= 12) {
      return `${baseRange} · ${formatMonthsToYearsText(totalMonths)}`;
    }

    return baseRange;
  };

  return (
    <section
      className="card calculator-card"
      aria-labelledby="calculator-inputs-heading"
    >
      <div className="card-header">
        <div>
          <h2 id="calculator-inputs-heading" className="card-title">
            Loan Parameters
          </h2>
          <p className="card-subtitle">
            Enter loan amount, annual rate, and tenure to compute EMI.
          </p>
        </div>
        <button
          type="button"
          className="reset-button"
          onClick={onReset}
          aria-label="Reset calculator to defaults"
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <form
        className="calculator-form"
        onSubmit={(event) => event.preventDefault()}
        noValidate
      >
        {/* Loan Amount */}
        <div className="form-field">
          <div className="field-label-row">
            <label htmlFor="loan-amount" className="field-label">
              Loan amount
            </label>
            {loanMagnitude && (
              <span className="field-badge" aria-live="polite">
                {loanMagnitude}
              </span>
            )}
          </div>

          <div
            className={`input-group ${
              validation.loanAmount.error ? "input-group--invalid" : ""
            }`}
          >
            <span className="input-affix input-affix--prefix" aria-hidden="true">
              ₹
            </span>
            <input
              id="loan-amount"
              name="loanAmount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="field-input"
              value={formState.loanAmount}
              onChange={(event) => onLoanAmountChange(event.target.value)}
              onFocus={onLoanAmountFocus}
              onBlur={onLoanAmountBlur}
              aria-invalid={!validation.loanAmount.isValid}
              aria-describedby={loanAmountDescribedBy}
            />
            <div className="stepper-group">
              <button
                type="button"
                className="stepper-button"
                onClick={() => onLoanAmountStep(-1)}
                disabled={isAmountAtMin}
                aria-label={`Decrease by ₹${formatIndianNumber(decreaseAmountStep)}`}
              >
                <Minus size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="stepper-button"
                onClick={() => onLoanAmountStep(1)}
                disabled={isAmountAtMax}
                aria-label={`Increase by ₹${formatIndianNumber(increaseAmountStep)}`}
              >
                <Plus size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <p id="loan-amount-hint" className="field-hint">
            Enter ₹1,000 to ₹10,00,00,000 (₹10 crore)
          </p>

          {validation.loanAmount.error && (
            <p
              id="loan-amount-error"
              className="field-error"
              role="alert"
            >
              <AlertCircle size={15} aria-hidden="true" />
              <span>{validation.loanAmount.error}</span>
            </p>
          )}
        </div>

        {/* Annual Interest Rate */}
        <div className="form-field">
          <div className="field-label-row">
            <label htmlFor="interest-rate" className="field-label">
              Annual interest rate
            </label>
            <span className="field-unit-tag">p.a.</span>
          </div>

          <div
            className={`input-group ${
              validation.annualRate.error ? "input-group--invalid" : ""
            }`}
          >
            <input
              id="interest-rate"
              name="annualRate"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="field-input"
              value={formState.annualRate}
              onChange={(event) => onAnnualRateChange(event.target.value)}
              aria-invalid={!validation.annualRate.isValid}
              aria-describedby={interestRateDescribedBy}
            />
            <span className="input-affix input-affix--suffix" aria-hidden="true">
              %
            </span>
            <div className="stepper-group">
              <button
                type="button"
                className="stepper-button"
                onClick={() => onAnnualRateStep(-1)}
                disabled={isRateAtMin}
                aria-label="Decrease by 0.25%"
              >
                <Minus size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="stepper-button"
                onClick={() => onAnnualRateStep(1)}
                disabled={isRateAtMax}
                aria-label="Increase by 0.25%"
              >
                <Plus size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <p id="interest-rate-hint" className="field-hint">
            0% to 36% per annum (supports up to 2 decimal places, e.g., 8.50%)
          </p>

          {validation.annualRate.error && (
            <p
              id="interest-rate-error"
              className="field-error"
              role="alert"
            >
              <AlertCircle size={15} aria-hidden="true" />
              <span>{validation.annualRate.error}</span>
            </p>
          )}
        </div>

        {/* Loan Tenure */}
        <div className="form-field">
          <div className="field-label-row field-label-row--wrap">
            <label htmlFor="loan-tenure" className="field-label">
              Loan tenure
            </label>

            <div
              className="unit-toggle"
              role="group"
              aria-label="Time unit"
            >
              <button
                type="button"
                className={`unit-toggle-button ${
                  formState.tenureUnit === "years"
                    ? "unit-toggle-button--active"
                    : ""
                }`}
                aria-pressed={formState.tenureUnit === "years"}
                onClick={() => onTenureUnitChange("years")}
              >
                Years
              </button>
              <button
                type="button"
                className={`unit-toggle-button ${
                  formState.tenureUnit === "months"
                    ? "unit-toggle-button--active"
                    : ""
                }`}
                aria-pressed={formState.tenureUnit === "months"}
                onClick={() => onTenureUnitChange("months")}
              >
                Months
              </button>
            </div>
          </div>

          <div
            className={`input-group ${
              validation.tenure.error ? "input-group--invalid" : ""
            }`}
          >
            <input
              id="loan-tenure"
              name="tenure"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              className="field-input"
              value={formState.tenure}
              onChange={(event) => onTenureChange(event.target.value)}
              aria-invalid={!validation.tenure.isValid}
              aria-describedby={tenureDescribedBy}
            />
            <span className="input-affix input-affix--suffix" aria-hidden="true">
              {formState.tenureUnit === "years" ? "yrs" : "mos"}
            </span>
            <div className="stepper-group">
              <button
                type="button"
                className="stepper-button"
                onClick={() => onTenureStep(-1)}
                disabled={isTenureAtMin}
                aria-label={`Decrease by 1 ${tenureUnitSingular}`}
              >
                <Minus size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="stepper-button"
                onClick={() => onTenureStep(1)}
                disabled={isTenureAtMax}
                aria-label={`Increase by 1 ${tenureUnitSingular}`}
              >
                <Plus size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <p id="loan-tenure-hint" className="field-hint">
            {getTenureHint()}
          </p>

          {validation.tenure.error && (
            <p id="loan-tenure-error" className="field-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{validation.tenure.error}</span>
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
