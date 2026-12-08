import { AlertTriangle, IndianRupee } from "lucide-react";
import { useAnimatedNumber } from "../hooks/useAnimatedNumber";
import type {
  CalculatorValidationResult,
  EmiCalculationResult,
  TenureUnit,
} from "../types/calculator";
import { formatINR } from "../utils/currency";
import { CopySummaryButton } from "./CopySummaryButton";

interface ResultCardsProps {
  result: EmiCalculationResult | null;
  validation: CalculatorValidationResult;
  tenureUnit: TenureUnit;
  resetSequence: number;
}

export function ResultCards({
  result,
  validation,
  tenureUnit,
  resetSequence,
}: ResultCardsProps) {
  const animatedEmi = useAnimatedNumber(result ? result.monthlyEmi : null);
  const animatedInterest = useAnimatedNumber(
    result ? result.totalInterest : null
  );
  const animatedTotalPayment = useAnimatedNumber(
    result ? result.totalPayment : null
  );

  if (!result || !validation.isValid) {
    const invalidFields: string[] = [];
    if (!validation.loanAmount.isValid) invalidFields.push("loan amount");
    if (!validation.annualRate.isValid) invalidFields.push("interest rate");
    if (!validation.tenure.isValid) invalidFields.push("loan tenure");

    return (
      <section
        className="results-panel results-panel--empty"
        aria-labelledby="results-heading"
      >
        <div className="empty-state" role="status" aria-live="polite">
          <div className="empty-header">
            <span className="empty-icon" aria-hidden="true">
              <AlertTriangle size={18} />
            </span>
            <div>
              <h2 id="results-heading" className="empty-title">
                Enter valid {invalidFields.join(" and ")} to calculate EMI
              </h2>
              <p className="empty-description">
                Results pause until all input fields fall within the allowed
                range.
              </p>
            </div>
          </div>

          <div className="empty-rows" aria-hidden="true">
            <div className="empty-row">
              <span>Monthly EMI</span>
              <strong>—</strong>
            </div>
            <div className="empty-row">
              <span>Total Interest</span>
              <strong>—</strong>
            </div>
            <div className="empty-row">
              <span>Total Payment</span>
              <strong>—</strong>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const displayEmi = animatedEmi ?? result.monthlyEmi;
  const displayInterest = animatedInterest ?? result.totalInterest;
  const displayTotalPayment = animatedTotalPayment ?? result.totalPayment;

  const formattedEmi = formatINR(displayEmi);
  const formattedInterest = formatINR(displayInterest);
  const formattedTotalPayment = formatINR(displayTotalPayment);

  const isLongEmi = formattedEmi.length >= 14;
  const isLongKpi =
    formattedInterest.length >= 13 || formattedTotalPayment.length >= 13;

  const principalShare =
    result.totalPayment > 0
      ? (result.principal / result.totalPayment) * 100
      : 100;
  const interestShare = Math.max(0, 100 - principalShare);

  return (
    <section className="results-panel" aria-labelledby="results-heading">
      <div className="results-beam" aria-hidden="true" />
      <div className="emi-hero" aria-live="polite">
        <div className="emi-hero-top">
          <div className="emi-hero-heading-group">
            <span className="emi-hero-icon" aria-hidden="true">
              <IndianRupee size={15} />
            </span>
            <h2 id="results-heading" className="emi-hero-label">
              Monthly EMI
            </h2>
          </div>

          <CopySummaryButton result={result} tenureUnit={tenureUnit} />
        </div>

        <p
          key={resetSequence}
          className={`emi-hero-amount ${
            isLongEmi ? "emi-hero-amount--compact" : ""
          } ${resetSequence > 0 ? "emi-hero-amount--refreshed" : ""}`}
          data-testid="monthly-emi-value"
        >
          {formattedEmi}
        </p>

        <p className="emi-hero-caption">
          Payable every month for {result.tenureMonths}{" "}
          {result.tenureMonths === 1 ? "instalment" : "instalments"}
        </p>

        <div
          className="split-track"
          role="img"
          aria-label={`Principal is ${principalShare.toFixed(
            1
          )}% and interest is ${interestShare.toFixed(1)}% of total payment`}
        >
          <div
            className="split-principal"
            style={{ width: `${principalShare}%` }}
          />
          <div
            className="split-interest"
            style={{ width: `${interestShare}%` }}
          />
        </div>

        <div className="split-legend">
          <div className="split-legend-item">
            <span
              className="legend-dot legend-dot--principal"
              aria-hidden="true"
            />
            <span className="split-legend-label">
              Principal ({principalShare.toFixed(1)}%)
            </span>
          </div>

          <div className="split-legend-item">
            <span
              className="legend-dot legend-dot--interest"
              aria-hidden="true"
            />
            <span className="split-legend-label">
              Interest ({interestShare.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>

      <div className={`kpi-grid ${isLongKpi ? "kpi-grid--stacked" : ""}`}>
        <article className="kpi-card">
          <h3 className="kpi-label">Total Interest</h3>
          <p
            className="kpi-value kpi-value--accent"
            data-testid="total-interest-value"
          >
            {formattedInterest}
          </p>
          <p className="kpi-sub">
            {interestShare.toFixed(1)}% of total repayment
          </p>
        </article>

        <article className="kpi-card">
          <h3 className="kpi-label">Total Payment</h3>
          <p className="kpi-value" data-testid="total-payment-value">
            {formattedTotalPayment}
          </p>
          <p className="kpi-sub">Principal plus total interest</p>
        </article>
      </div>
    </section>
  );
}
