import { AlertCircle, Minus, Plus, RotateCcw } from "lucide-react";
import {
  DEFAULT_INTEREST_RATE,
  DEFAULT_LOAN_AMOUNT,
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
  type TenureUnit,
} from "../types/calculator";
import {
  formatINR,
  formatIndianMagnitude,
  formatIndianNumber,
} from "../utils/currency";
import { convertTenureToMonths } from "../utils/emi";
import { getLoanAmountStep } from "../utils/validation";

interface CalculatorFormProps {
  formState: CalculatorFormState;
  validation: CalculatorValidationResult;
  onLoanAmountChange: (value: string) => void;
  onLoanAmountSliderChange: (amount: number) => void;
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

const SLIDER_MAX_TICKS = 1000;
const LOG_MIN_AMOUNT = Math.log10(MIN_LOAN_AMOUNT);
const LOG_MAX_AMOUNT = Math.log10(MAX_LOAN_AMOUNT);

function amountToSliderPosition(amount: number): number {
  const clamped = Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, amount));
  const ratio =
    (Math.log10(clamped) - LOG_MIN_AMOUNT) / (LOG_MAX_AMOUNT - LOG_MIN_AMOUNT);
  return Math.round(ratio * SLIDER_MAX_TICKS);
}

function sliderPositionToAmount(position: number): number {
  const ratio = Math.min(1, Math.max(0, position / SLIDER_MAX_TICKS));
  const rawAmount = Math.pow(
    10,
    LOG_MIN_AMOUNT + ratio * (LOG_MAX_AMOUNT - LOG_MIN_AMOUNT)
  );

  let step = 500_000;
  if (rawAmount < 50_000) step = 1_000;
  else if (rawAmount < 500_000) step = 5_000;
  else if (rawAmount < 2_500_000) step = 25_000;
  else if (rawAmount < 10_000_000) step = 100_000;

  const rounded = Math.round(rawAmount / step) * step;
  return Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, rounded));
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
  onLoanAmountSliderChange,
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
  const validAmount =
    validation.loanAmount.isValid && validation.loanAmount.value !== null
      ? validation.loanAmount.value
      : DEFAULT_LOAN_AMOUNT;
  const loanMagnitude =
    validation.loanAmount.isValid && validation.loanAmount.value !== null
      ? formatIndianMagnitude(validation.loanAmount.value)
      : "";
  const amountSliderPos = amountToSliderPosition(validAmount);

  const validRate =
    validation.annualRate.isValid && validation.annualRate.value !== null
      ? validation.annualRate.value
      : DEFAULT_INTEREST_RATE;

  const maxTenureForUnit =
    formState.tenureUnit === "years" ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;
  const minTenureForUnit =
    formState.tenureUnit === "years" ? MIN_TENURE_YEARS : MIN_TENURE_MONTHS;

  const validTenure =
    validation.tenure.isValid && validation.tenure.value !== null
      ? validation.tenure.value
      : formState.tenureUnit === "years"
        ? DEFAULT_TENURE_VALUE
        : 60;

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
        ? "1 to 30 years (up to 360 months)"
        : "1 to 360 months (up to 30 years)";

    if (!validation.tenure.isValid || validation.tenure.value === null) {
      return baseRange;
    }

    const totalMonths = convertTenureToMonths(
      validation.tenure.value,
      formState.tenureUnit
    );

    if (formState.tenureUnit === "years") {
      return `${baseRange}, equal to ${totalMonths} months`;
    }

    if (totalMonths >= 12) {
      return `${baseRange}, equal to ${formatMonthsToYearsText(totalMonths)}`;
    }

    return baseRange;
  };

  return (
    <section
      className="inputs-panel"
      aria-labelledby="calculator-inputs-heading"
    >
      <div className="panel-header">
        <div>
          <h2 id="calculator-inputs-heading" className="panel-title">
            Loan parameters
          </h2>
          <p className="panel-subtitle">
            Type values directly or use the scales to compare scenarios.
          </p>
        </div>
        <button
          type="button"
          className="reset-button"
          onClick={onReset}
          aria-label="Reset calculator to defaults"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <form
        className="calculator-form"
        onSubmit={(event) => event.preventDefault()}
        noValidate
      >
        <div className="form-field">
          <div className="field-label-row">
            <label htmlFor="loan-amount" className="field-label">
              Loan amount
            </label>
            {loanMagnitude && (
              <span className="field-readout" aria-live="polite">
                {loanMagnitude}
              </span>
            )}
          </div>

          <div
            className={`input-well ${
              validation.loanAmount.error ? "input-well--invalid" : ""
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
                aria-label={`Decrease by ₹${formatIndianNumber(
                  decreaseAmountStep
                )}`}
              >
                <Minus size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="stepper-button"
                onClick={() => onLoanAmountStep(1)}
                disabled={isAmountAtMax}
                aria-label={`Increase by ₹${formatIndianNumber(
                  increaseAmountStep
                )}`}
              >
                <Plus size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="range-block">
            <input
              type="range"
              className="range-slider"
              min={0}
              max={SLIDER_MAX_TICKS}
              step={1}
              value={amountSliderPos}
              onChange={(event) =>
                onLoanAmountSliderChange(
                  sliderPositionToAmount(Number(event.target.value))
                )
              }
              style={{
                background: `linear-gradient(to right, var(--accent-teal) ${
                  (amountSliderPos / SLIDER_MAX_TICKS) * 100
                }%, var(--rule-line) ${
                  (amountSliderPos / SLIDER_MAX_TICKS) * 100
                }%)`,
              }}
              aria-label="Borrowing scale"
              aria-valuetext={formatINR(validAmount)}
            />
            <div className="range-ticks" aria-hidden="true">
              <span>₹1,000</span>
              <span>₹5 Lakh</span>
              <span>₹1 Crore</span>
              <span>₹10 Crore</span>
            </div>
          </div>

          <p id="loan-amount-hint" className="field-hint">
            Between ₹1,000 and ₹10,00,00,000 (₹10 crore)
          </p>

          {validation.loanAmount.error && (
            <p id="loan-amount-error" className="field-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{validation.loanAmount.error}</span>
            </p>
          )}
        </div>

        <div className="form-field">
          <div className="field-label-row">
            <label htmlFor="interest-rate" className="field-label">
              Annual interest rate
            </label>
            <span className="field-meta">Per annum</span>
          </div>

          <div
            className={`input-well ${
              validation.annualRate.error ? "input-well--invalid" : ""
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

          <div className="range-block">
            <input
              type="range"
              className="range-slider"
              min={MIN_INTEREST_RATE}
              max={MAX_INTEREST_RATE}
              step={0.25}
              value={validRate}
              onChange={(event) => onAnnualRateChange(event.target.value)}
              style={{
                background: `linear-gradient(to right, var(--accent-teal) ${
                  (validRate / MAX_INTEREST_RATE) * 100
                }%, var(--rule-line) ${
                  (validRate / MAX_INTEREST_RATE) * 100
                }%)`,
              }}
              aria-label="Percentage scale"
              aria-valuetext={`${validRate}%`}
            />
            <div className="range-ticks" aria-hidden="true">
              <span>0%</span>
              <span>12%</span>
              <span>24%</span>
              <span>36%</span>
            </div>
          </div>

          <p id="interest-rate-hint" className="field-hint">
            0% to 36% per annum (supports decimals like 8.50%)
          </p>

          {validation.annualRate.error && (
            <p id="interest-rate-error" className="field-error" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{validation.annualRate.error}</span>
            </p>
          )}
        </div>

        <div className="form-field">
          <div className="field-label-row field-label-row--wrap">
            <label htmlFor="loan-tenure" className="field-label">
              Loan tenure
            </label>

            <div className="unit-toggle" role="group" aria-label="Time unit">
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
            className={`input-well ${
              validation.tenure.error ? "input-well--invalid" : ""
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

          <div className="range-block">
            <input
              type="range"
              className="range-slider"
              min={minTenureForUnit}
              max={maxTenureForUnit}
              step={1}
              value={Math.min(maxTenureForUnit, Math.max(minTenureForUnit, validTenure))}
              onChange={(event) => onTenureChange(event.target.value)}
              style={{
                background: `linear-gradient(to right, var(--accent-teal) ${
                  ((Math.min(maxTenureForUnit, Math.max(minTenureForUnit, validTenure)) -
                    minTenureForUnit) /
                    (maxTenureForUnit - minTenureForUnit)) *
                  100
                }%, var(--rule-line) ${
                  ((Math.min(maxTenureForUnit, Math.max(minTenureForUnit, validTenure)) -
                    minTenureForUnit) /
                    (maxTenureForUnit - minTenureForUnit)) *
                  100
                }%)`,
              }}
              aria-label="Duration scale"
              aria-valuetext={`${validTenure} ${formState.tenureUnit}`}
            />
            <div className="range-ticks" aria-hidden="true">
              <span>{formState.tenureUnit === "years" ? "1 yr" : "1 mo"}</span>
              <span>{formState.tenureUnit === "years" ? "10 yrs" : "120 mos"}</span>
              <span>{formState.tenureUnit === "years" ? "20 yrs" : "240 mos"}</span>
              <span>{formState.tenureUnit === "years" ? "30 yrs" : "360 mos"}</span>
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
