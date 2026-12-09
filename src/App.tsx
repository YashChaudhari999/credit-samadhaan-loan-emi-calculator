import { useEffect, useRef, useState } from "react";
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

const REALTIME_MIN_CLAMP_DELAY_MS = 600;

export function App() {
  const [formState, setFormState] = useState<CalculatorFormState>(() =>
    createDefaultFormState()
  );
  const [resetSequence, setResetSequence] = useState(0);
  const isLoanAmountFocusedRef = useRef(false);

  // Distinguish pointer clicks/taps from keyboard navigation so pointer presses never
  // flash a blue focus outline while Tab/arrow-key navigation stays clearly outlined.
  useEffect(() => {
    const root = document.documentElement;
    const markPointer = () => {
      root.dataset.interaction = "pointer";
    };
    const markKeyboard = (event: KeyboardEvent) => {
      if (
        event.key === "Tab" ||
        event.key.startsWith("Arrow") ||
        event.key === "Home" ||
        event.key === "End"
      ) {
        root.dataset.interaction = "keyboard";
      }
    };

    window.addEventListener("pointerdown", markPointer, true);
    window.addEventListener("mousedown", markPointer, true);
    window.addEventListener("touchstart", markPointer, {
      capture: true,
      passive: true,
    });
    window.addEventListener("keydown", markKeyboard, true);

    return () => {
      window.removeEventListener("pointerdown", markPointer, true);
      window.removeEventListener("mousedown", markPointer, true);
      window.removeEventListener("touchstart", markPointer, true);
      window.removeEventListener("keydown", markKeyboard, true);
    };
  }, []);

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

  // Real-time clamping for below-minimum or empty inputs after a brief typing pause
  // so users can still type multi-digit numbers (e.g. "25000") without keystroke hijacking.
  useEffect(() => {
    const needsAmountClamp = !validation.loanAmount.isValid;
    const needsRateClamp =
      !validation.annualRate.isValid || formState.annualRate.endsWith(".");
    const needsTenureClamp = !validation.tenure.isValid;

    if (!needsAmountClamp && !needsRateClamp && !needsTenureClamp) {
      return;
    }

    const timer = window.setTimeout(() => {
      setFormState((prev) => {
        let next = prev;

        // Clamp Loan Amount
        const parsedAmount = parseLoanAmountString(prev.loanAmount);
        if (parsedAmount === null || parsedAmount < MIN_LOAN_AMOUNT) {
          const formatted = isLoanAmountFocusedRef.current
            ? String(MIN_LOAN_AMOUNT)
            : formatIndianNumber(MIN_LOAN_AMOUNT);
          next = { ...next, loanAmount: formatted };
        } else if (parsedAmount > MAX_LOAN_AMOUNT) {
          const formatted = isLoanAmountFocusedRef.current
            ? String(MAX_LOAN_AMOUNT)
            : formatIndianNumber(MAX_LOAN_AMOUNT);
          next = { ...next, loanAmount: formatted };
        }

        // Clamp Annual Interest Rate
        const rawRate = prev.annualRate.trim();
        if (rawRate === "" || rawRate === ".") {
          next = { ...next, annualRate: String(MIN_INTEREST_RATE) };
        } else {
          const cleanedRate = rawRate.endsWith(".")
            ? rawRate.slice(0, -1)
            : rawRate;
          const parsedRate = Number(cleanedRate);
          if (!Number.isFinite(parsedRate) || parsedRate < MIN_INTEREST_RATE) {
            next = { ...next, annualRate: String(MIN_INTEREST_RATE) };
          } else if (parsedRate > MAX_INTEREST_RATE) {
            next = { ...next, annualRate: String(MAX_INTEREST_RATE) };
          } else if (rawRate.endsWith(".")) {
            next = { ...next, annualRate: String(parsedRate) };
          }
        }

        // Clamp Loan Tenure
        const minForUnit =
          prev.tenureUnit === "years" ? MIN_TENURE_YEARS : MIN_TENURE_MONTHS;
        const maxForUnit =
          prev.tenureUnit === "years" ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;
        const rawTenure = prev.tenure.trim();
        const parsedTenure = Number(rawTenure);
        if (
          rawTenure === "" ||
          !Number.isFinite(parsedTenure) ||
          parsedTenure < minForUnit
        ) {
          next = { ...next, tenure: String(minForUnit) };
        } else if (parsedTenure > maxForUnit) {
          next = { ...next, tenure: String(maxForUnit) };
        }

        return next;
      });
    }, REALTIME_MIN_CLAMP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [
    formState.loanAmount,
    formState.annualRate,
    formState.tenure,
    formState.tenureUnit,
    validation.loanAmount.isValid,
    validation.annualRate.isValid,
    validation.tenure.isValid,
  ]);

  const handleLoanAmountChange = (value: string) => {
    const cleaned = value.replace(/[₹,\s]/g, "").replace(/\.00$/, "");
    if (!/^\d*$/.test(cleaned)) {
      return;
    }

    if (cleaned === "") {
      setFormState((prev) => ({ ...prev, loanAmount: "" }));
      return;
    }

    const numeric = Number(cleaned);
    if (numeric > MAX_LOAN_AMOUNT) {
      setFormState((prev) => ({
        ...prev,
        loanAmount: String(MAX_LOAN_AMOUNT),
      }));
      return;
    }

    setFormState((prev) => ({ ...prev, loanAmount: cleaned }));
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
    isLoanAmountFocusedRef.current = true;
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
    isLoanAmountFocusedRef.current = false;
    const parsed = parseLoanAmountString(formState.loanAmount);
    const clamped =
      parsed === null
        ? MIN_LOAN_AMOUNT
        : Math.min(MAX_LOAN_AMOUNT, Math.max(MIN_LOAN_AMOUNT, parsed));

    setFormState((prev) => ({
      ...prev,
      loanAmount: formatIndianNumber(clamped),
    }));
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
    const cleaned = value.trim().replace(/%$/g, "");
    if (!/^(?:\d+(?:\.\d{0,2})?|\.\d{0,2})?$/.test(cleaned)) {
      return;
    }

    if (cleaned === "" || cleaned === ".") {
      setFormState((prev) => ({ ...prev, annualRate: cleaned }));
      return;
    }

    if (cleaned.endsWith(".")) {
      const intPrefix = Number(cleaned.slice(0, -1));
      if (intPrefix >= MAX_INTEREST_RATE) {
        setFormState((prev) => ({
          ...prev,
          annualRate: String(MAX_INTEREST_RATE),
        }));
        return;
      }
      setFormState((prev) => ({ ...prev, annualRate: cleaned }));
      return;
    }

    const numeric = Number(cleaned);
    if (numeric > MAX_INTEREST_RATE) {
      setFormState((prev) => ({
        ...prev,
        annualRate: String(MAX_INTEREST_RATE),
      }));
      return;
    }

    setFormState((prev) => ({ ...prev, annualRate: cleaned }));
  };

  const handleAnnualRateBlur = () => {
    setFormState((prev) => {
      const raw = prev.annualRate.trim();
      if (raw === "" || raw === ".") {
        return { ...prev, annualRate: String(MIN_INTEREST_RATE) };
      }
      const normalizedRaw = raw.endsWith(".") ? raw.slice(0, -1) : raw;
      const parsed = Number(normalizedRaw);
      if (!Number.isFinite(parsed)) {
        return { ...prev, annualRate: String(MIN_INTEREST_RATE) };
      }
      const clamped =
        Math.round(
          Math.min(
            MAX_INTEREST_RATE,
            Math.max(MIN_INTEREST_RATE, parsed)
          ) * 100
        ) / 100;
      return { ...prev, annualRate: String(clamped) };
    });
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
    if (!/^\d*$/.test(value)) {
      return;
    }

    if (value === "") {
      setFormState((prev) => ({ ...prev, tenure: "" }));
      return;
    }

    const maxForUnit =
      formState.tenureUnit === "years" ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;
    const numeric = Number(value);

    if (numeric > maxForUnit) {
      setFormState((prev) => ({ ...prev, tenure: String(maxForUnit) }));
      return;
    }

    setFormState((prev) => ({ ...prev, tenure: value }));
  };

  const handleTenureBlur = () => {
    setFormState((prev) => {
      const minForUnit =
        prev.tenureUnit === "years" ? MIN_TENURE_YEARS : MIN_TENURE_MONTHS;
      const maxForUnit =
        prev.tenureUnit === "years" ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;

      if (prev.tenure.trim() === "") {
        return { ...prev, tenure: String(minForUnit) };
      }

      const parsed = Number(prev.tenure);
      if (!Number.isFinite(parsed)) {
        return { ...prev, tenure: String(minForUnit) };
      }

      const clamped = Math.min(
        maxForUnit,
        Math.max(minForUnit, Math.trunc(parsed))
      );
      return { ...prev, tenure: String(clamped) };
    });
  };

  const handleTenureUnitChange = (unit: TenureUnit) => {
    setFormState((prev) => {
      if (prev.tenureUnit === unit) {
        return prev;
      }

      const minForUnit =
        unit === "years" ? MIN_TENURE_YEARS : MIN_TENURE_MONTHS;
      const maxForUnit =
        unit === "years" ? MAX_TENURE_YEARS : MAX_TENURE_MONTHS;

      if (prev.tenure.trim() === "") {
        return { ...prev, tenureUnit: unit, tenure: String(minForUnit) };
      }

      const parsed = Number(prev.tenure);
      if (!Number.isFinite(parsed)) {
        return { ...prev, tenureUnit: unit, tenure: String(minForUnit) };
      }

      const converted =
        unit === "months"
          ? Math.trunc(parsed) * 12
          : Math.round(Math.trunc(parsed) / 12);

      const clamped = Math.min(maxForUnit, Math.max(minForUnit, converted));
      return { ...prev, tenureUnit: unit, tenure: String(clamped) };
    });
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
              onAnnualRateBlur={handleAnnualRateBlur}
              onAnnualRateStep={handleAnnualRateStep}
              onTenureChange={handleTenureChange}
              onTenureBlur={handleTenureBlur}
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
