import { CalculatorForm } from "./components/CalculatorForm";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { LoanSummary } from "./components/LoanSummary";
import { ResultCards } from "./components/ResultCards";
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
  type TenureUnit,
} from "./types/calculator";
import { formatIndianNumber, parseLoanAmountString } from "./utils/currency";
import { calculateEmi } from "./utils/emi";
import {
  createDefaultFormState,
  getLoanAmountStep,
  validateCalculatorInputs,
  validateLoanAmount,
} from "./utils/validation";
import { useState } from "react";

export function App() {
  const [formState, setFormState] = useState<CalculatorFormState>(() =>
    createDefaultFormState()
  );
  const [resetSequence, setResetSequence] = useState(0);

  const validation = validateCalculatorInputs(formState);

  const result =
    validation.isValid &&
    validation.loanAmount.value !== null &&
    validation.annualRate.value !== null &&
    validation.tenureMonths !== null
      ? calculateEmi({
          principal: validation.loanAmount.value,
          annualRate: validation.annualRate.value,
          tenureMonths: validation.tenureMonths,
        })
      : null;

  const handleLoanAmountChange = (value: string) => {
    const cleaned = value.replace(/[₹,\s]/g, "").replace(/\.00$/, "");
    if (/^\d*$/.test(cleaned)) {
      setFormState((prev) => ({ ...prev, loanAmount: cleaned }));
    }
  };

  const handleLoanAmountSliderChange = (amount: number) => {
    const clamped = Math.min(
      MAX_LOAN_AMOUNT,
      Math.max(MIN_LOAN_AMOUNT, amount)
    );
    setFormState((prev) => ({
      ...prev,
      loanAmount: formatIndianNumber(clamped),
    }));
  };

  const handleLoanAmountFocus = () => {
    const currentValidation = validateLoanAmount(formState.loanAmount);
    if (currentValidation.isValid && currentValidation.value !== null) {
      const rawValue = String(currentValidation.value);
      setFormState((prev) => ({
        ...prev,
        loanAmount: rawValue,
      }));
    }
  };

  const handleLoanAmountBlur = () => {
    const currentValidation = validateLoanAmount(formState.loanAmount);
    if (currentValidation.isValid && currentValidation.value !== null) {
      const formattedValue = formatIndianNumber(currentValidation.value);
      setFormState((prev) => ({
        ...prev,
        loanAmount: formattedValue,
      }));
    }
  };

  const handleLoanAmountStep = (direction: 1 | -1) => {
    let nextAmount = DEFAULT_LOAN_AMOUNT;

    if (validation.loanAmount.isValid && validation.loanAmount.value !== null) {
      const current = validation.loanAmount.value;
      const step = getLoanAmountStep(current, direction);
      nextAmount = Math.min(
        MAX_LOAN_AMOUNT,
        Math.max(MIN_LOAN_AMOUNT, current + direction * step)
      );
    } else {
      const parsed = parseLoanAmountString(formState.loanAmount);
      if (parsed !== null && parsed < MIN_LOAN_AMOUNT) {
        nextAmount = MIN_LOAN_AMOUNT;
      } else if (parsed !== null && parsed > MAX_LOAN_AMOUNT) {
        nextAmount = MAX_LOAN_AMOUNT;
      }
    }

    setFormState((prev) => ({
      ...prev,
      loanAmount: formatIndianNumber(nextAmount),
    }));
  };

  const handleAnnualRateChange = (value: string) => {
    setFormState((prev) => ({ ...prev, annualRate: value }));
  };

  const handleAnnualRateStep = (direction: 1 | -1) => {
    const step = 0.25;
    let nextRate = DEFAULT_INTEREST_RATE;

    if (validation.annualRate.isValid && validation.annualRate.value !== null) {
      const current = validation.annualRate.value;
      nextRate =
        Math.round(
          Math.min(
            MAX_INTEREST_RATE,
            Math.max(MIN_INTEREST_RATE, current + direction * step)
          ) * 100
        ) / 100;
    }

    setFormState((prev) => ({
      ...prev,
      annualRate: String(nextRate),
    }));
  };

  const handleTenureChange = (value: string) => {
    setFormState((prev) => ({ ...prev, tenure: value }));
  };

  const handleTenureUnitChange = (unit: TenureUnit) => {
    setFormState((prev) => ({ ...prev, tenureUnit: unit }));
  };

  const handleTenureStep = (direction: 1 | -1) => {
    const minForUnit =
      formState.tenureUnit === "years" ? MIN_TENURE_YEARS : MIN_TENURE_MONTHS;
    const maxForUnit =
      formState.tenureUnit === "years" ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;

    let nextTenure =
      formState.tenureUnit === "years" ? DEFAULT_TENURE_VALUE : 12;

    if (validation.tenure.isValid && validation.tenure.value !== null) {
      nextTenure = Math.min(
        maxForUnit,
        Math.max(minForUnit, validation.tenure.value + direction)
      );
    }

    setFormState((prev) => ({
      ...prev,
      tenure: String(nextTenure),
    }));
  };

  const handleReset = () => {
    setFormState(createDefaultFormState());
    setResetSequence((prev) => prev + 1);
  };

  return (
    <div className="app-shell">
      <Header />

      <main className="main-content">
        <div className="container">
          <div className="calculator-grid">
            <CalculatorForm
              formState={formState}
              validation={validation}
              onLoanAmountChange={handleLoanAmountChange}
              onLoanAmountSliderChange={handleLoanAmountSliderChange}
              onLoanAmountFocus={handleLoanAmountFocus}
              onLoanAmountBlur={handleLoanAmountBlur}
              onLoanAmountStep={handleLoanAmountStep}
              onAnnualRateChange={handleAnnualRateChange}
              onAnnualRateStep={handleAnnualRateStep}
              onTenureChange={handleTenureChange}
              onTenureUnitChange={handleTenureUnitChange}
              onTenureStep={handleTenureStep}
              onReset={handleReset}
            />

            <div className="statement-panel">
              <ResultCards
                result={result}
                validation={validation}
                tenureUnit={formState.tenureUnit}
                resetSequence={resetSequence}
              />
              <LoanSummary result={result} tenureUnit={formState.tenureUnit} />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default App;
