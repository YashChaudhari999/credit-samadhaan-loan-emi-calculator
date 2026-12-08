import { useEffect, useRef, useState } from "react";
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
import {
  formatINR,
  formatIndianMagnitude,
  formatIndianNumber,
  parseLoanAmountString,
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
  onAnnualRateBlur: () => void;
  onAnnualRateStep: (direction: 1 | -1) => void;
  onTenureChange: (value: string) => void;
  onTenureBlur: () => void;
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
  onAnnualRateBlur,
  onAnnualRateStep,
  onTenureChange,
  onTenureBlur,
  onTenureUnitChange,
  onTenureStep,
  onReset,
}: CalculatorFormProps) {
  const [isResetAnimating, setIsResetAnimating] = useState(false);
  const [shakeFields, setShakeFields] = useState({
    loanAmount: false,
    annualRate: false,
    tenure: false,
  });

  const prevValidRef = useRef({
    loanAmount: validation.loanAmount.isValid,
    annualRate: validation.annualRate.isValid,
    tenure: validation.tenure.isValid,
  });

  useEffect(() => {
    const prev = prevValidRef.current;
    const newlyInvalid = {
      loanAmount:
        prev.loanAmount &&
        !validation.loanAmount.isValid &&
        formState.loanAmount.trim() !== "",
      annualRate:
        prev.annualRate &&
        !validation.annualRate.isValid &&
        formState.annualRate.trim() !== "",
      tenure:
        prev.tenure &&
        !validation.tenure.isValid &&
        formState.tenure.trim() !== "",
    };

    prevValidRef.current = {
      loanAmount: validation.loanAmount.isValid,
      annualRate: validation.annualRate.isValid,
      tenure: validation.tenure.isValid,
    };

    if (
      !newlyInvalid.loanAmount &&
      !newlyInvalid.annualRate &&
      !newlyInvalid.tenure
    ) {
      return;
    }

    setShakeFields((current) => ({
      loanAmount: current.loanAmount || newlyInvalid.loanAmount,
      annualRate: current.annualRate || newlyInvalid.annualRate,
      tenure: current.tenure || newlyInvalid.tenure,
    }));

    const timer = window.setTimeout(() => {
      setShakeFields({
        loanAmount: false,
        annualRate: false,
        tenure: false,
      });
    }, 420);

    return () => window.clearTimeout(timer);
  }, [
    validation.loanAmount.isValid,
    validation.annualRate.isValid,
    validation.tenure.isValid,
    formState.loanAmount,
    formState.annualRate,
    formState.tenure,
  ]);

  useEffect(() => {
    if (!isResetAnimating) {
      return;
    }
    const timer = window.setTimeout(() => {
      setIsResetAnimating(false);
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [isResetAnimating]);

  const handleResetClick = () => {
    setIsResetAnimating(true);
    onReset();
  };
  const parsedAmountOrNull = parseLoanAmountString(formState.loanAmount);
  const sliderAmount =
    validation.loanAmount.isValid && validation.loanAmount.value !== null
      ? validation.loanAmount.value
      : parsedAmountOrNull !== null
        ? Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, parsedAmountOrNull))
        : MIN_LOAN_AMOUNT;
  const amountSliderPos = amountToSliderPosition(sliderAmount);
  const amountSliderPercent = (amountSliderPos / SLIDER_MAX_TICKS) * 100;

  const loanMagnitude =
    validation.loanAmount.isValid && validation.loanAmount.value !== null
      ? formatIndianMagnitude(validation.loanAmount.value)
      : "";

  const parsedRateRaw = Number(formState.annualRate.trim());
  const sliderRate =
    validation.annualRate.isValid && validation.annualRate.value !== null
      ? validation.annualRate.value
      : formState.annualRate.trim() !== "" && Number.isFinite(parsedRateRaw)
        ? Math.min(MAX_INTEREST_RATE, Math.max(MIN_INTEREST_RATE, parsedRateRaw))
        : MIN_INTEREST_RATE;
  const rateSliderPercent = (sliderRate / MAX_INTEREST_RATE) * 100;

  const maxTenureForUnit =
    formState.tenureUnit === "years" ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;
  const minTenureForUnit =
    formState.tenureUnit === "years" ? MIN_TENURE_YEARS : MIN_TENURE_MONTHS;

  const parsedTenureRaw = Number(formState.tenure.trim());
  const sliderTenure =
    validation.tenure.isValid && validation.tenure.value !== null
      ? validation.tenure.value
      : formState.tenure.trim() !== "" && Number.isFinite(parsedTenureRaw)
        ? Math.min(
            maxTenureForUnit,
            Math.max(minTenureForUnit, Math.round(parsedTenureRaw))
          )
        : minTenureForUnit;
  const tenureSliderPercent =
    ((sliderTenure - minTenureForUnit) /
      (maxTenureForUnit - minTenureForUnit)) *
    100;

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
    if (!validation.tenure.isValid || validation.tenure.value === null) {
      return formState.tenureUnit === "years"
        ? "Whole years from 1 to 30 (max 360 months)"
        : "Whole months from 1 to 360 (max 30 years)";
    }

    const totalMonths = convertTenureToMonths(
      validation.tenure.value,
      formState.tenureUnit
    );

    if (formState.tenureUnit === "years") {
      return `Equals ${totalMonths} monthly instalments`;
    }

    if (totalMonths >= 12) {
      return `Equals ${formatMonthsToYearsText(totalMonths)}`;
    }

    return `${totalMonths} ${totalMonths === 1 ? "month" : "months"} total`;
  };

  return (
    <section
      className="panel inputs-panel"
      aria-labelledby="calculator-inputs-heading"
    >
      <div className="panel-header">
        <div>
          <h2 id="calculator-inputs-heading" className="panel-title">
            Loan parameters
          </h2>
          <p className="panel-subtitle">
            Enter exact figures or adjust the controls below.
          </p>
        </div>
        <button
          type="button"
          className={`reset-button ${
            isResetAnimating ? "reset-button--confirmed" : ""
          }`}
          onClick={handleResetClick}
          aria-label="Reset calculator to defaults"
        >
          <RotateCcw
            size={14}
            className={isResetAnimating ? "reset-icon--spinning" : ""}
            aria-hidden="true"
          />
          <span className="swap-label-stack">
            <span className="swap-label-sizer" aria-hidden="true">
              Reset
            </span>
            <span className="swap-label-sizer" aria-hidden="true">
              Restored
            </span>
            <span
              key={isResetAnimating ? "restored" : "reset"}
              className="swap-label-active"
            >
              {isResetAnimating ? "Restored" : "Reset"}
            </span>
          </span>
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
              <span className="field-readout" aria-live="polite">
                {loanMagnitude}
              </span>
            )}
          </div>

          <div
            className={`input-control ${
              validation.loanAmount.error ? "input-control--invalid" : ""
            } ${shakeFields.loanAmount ? "input-control--shake" : ""}`}
          >
            <span className="input-symbol" aria-hidden="true">
              ₹
            </span>
            <input
              id="loan-amount"
              name="loanAmount"
              type="text"
              inputMode="numeric"
              pattern="[0-9,]*"
              autoComplete="off"
              className="field-input"
              value={formState.loanAmount}
              onChange={(event) => onLoanAmountChange(event.target.value)}
              onFocus={onLoanAmountFocus}
              onBlur={onLoanAmountBlur}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  onLoanAmountBlur();
                }
              }}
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
                <Minus size={14} aria-hidden="true" />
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
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className={`range-block ${
              !validation.loanAmount.isValid ? "range-block--muted" : ""
            }`}
          >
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
                background: `linear-gradient(to right, var(--color-brand-600) ${amountSliderPercent}%, var(--color-neutral-200) ${amountSliderPercent}%)`,
              }}
              aria-label="Borrowing scale"
              aria-valuetext={formatINR(sliderAmount)}
            />
            <div
              id="loan-amount-hint"
              className="range-bounds"
            >
              <span>₹1,000</span>
              <span>₹10,00,00,000 (₹10 Cr)</span>
            </div>
          </div>

          {validation.loanAmount.error && (
            <p id="loan-amount-error" className="field-error" role="alert">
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
            <span className="field-meta">Per annum</span>
          </div>

          <div
            className={`input-control ${
              validation.annualRate.error ? "input-control--invalid" : ""
            } ${shakeFields.annualRate ? "input-control--shake" : ""}`}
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
              onBlur={onAnnualRateBlur}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  onAnnualRateBlur();
                }
              }}
              aria-invalid={!validation.annualRate.isValid}
              aria-describedby={interestRateDescribedBy}
            />
            <span className="input-unit" aria-hidden="true">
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
                <Minus size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="stepper-button"
                onClick={() => onAnnualRateStep(1)}
                disabled={isRateAtMax}
                aria-label="Increase by 0.25%"
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className={`range-block ${
              !validation.annualRate.isValid ? "range-block--muted" : ""
            }`}
          >
            <input
              type="range"
              className="range-slider"
              min={MIN_INTEREST_RATE}
              max={MAX_INTEREST_RATE}
              step={0.25}
              value={sliderRate}
              onChange={(event) => onAnnualRateChange(event.target.value)}
              style={{
                background: `linear-gradient(to right, var(--color-brand-600) ${rateSliderPercent}%, var(--color-neutral-200) ${rateSliderPercent}%)`,
              }}
              aria-label="Percentage scale"
              aria-valuetext={`${sliderRate}%`}
            />
            <div id="interest-rate-hint" className="range-bounds">
              <span>0%</span>
              <span>Up to 36% (decimals supported)</span>
            </div>
          </div>

          {validation.annualRate.error && (
            <p id="interest-rate-error" className="field-error" role="alert">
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

            <div className="unit-toggle" role="group" aria-label="Time unit">
              <span
                className={`unit-toggle-thumb ${
                  formState.tenureUnit === "months"
                    ? "unit-toggle-thumb--months"
                    : ""
                }`}
                aria-hidden="true"
              />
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
            className={`input-control ${
              validation.tenure.error ? "input-control--invalid" : ""
            } ${shakeFields.tenure ? "input-control--shake" : ""}`}
          >
            <input
              id="loan-tenure"
              name="tenure"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              className="field-input"
              value={formState.tenure}
              onChange={(event) => onTenureChange(event.target.value)}
              onBlur={onTenureBlur}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  onTenureBlur();
                }
              }}
              aria-invalid={!validation.tenure.isValid}
              aria-describedby={tenureDescribedBy}
            />
            <span className="input-unit" aria-hidden="true">
              {formState.tenureUnit}
            </span>
            <div className="stepper-group">
              <button
                type="button"
                className="stepper-button"
                onClick={() => onTenureStep(-1)}
                disabled={isTenureAtMin}
                aria-label={`Decrease by 1 ${tenureUnitSingular}`}
              >
                <Minus size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="stepper-button"
                onClick={() => onTenureStep(1)}
                disabled={isTenureAtMax}
                aria-label={`Increase by 1 ${tenureUnitSingular}`}
              >
                <Plus size={14} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className={`range-block ${
              !validation.tenure.isValid ? "range-block--muted" : ""
            }`}
          >
            <input
              type="range"
              className="range-slider"
              min={minTenureForUnit}
              max={maxTenureForUnit}
              step={1}
              value={sliderTenure}
              onChange={(event) => onTenureChange(event.target.value)}
              style={{
                background: `linear-gradient(to right, var(--color-brand-600) ${tenureSliderPercent}%, var(--color-neutral-200) ${tenureSliderPercent}%)`,
              }}
              aria-label="Duration scale"
              aria-valuetext={`${sliderTenure} ${formState.tenureUnit}`}
            />
            <div className="range-bounds">
              <span>{formState.tenureUnit === "years" ? "1 year" : "1 month"}</span>
              <span id="loan-tenure-hint">{getTenureHint()}</span>
              <span>
                {formState.tenureUnit === "years" ? "30 years" : "360 months"}
              </span>
            </div>
          </div>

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
