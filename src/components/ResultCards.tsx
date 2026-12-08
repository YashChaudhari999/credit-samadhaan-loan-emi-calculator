import { AlertTriangle, IndianRupee, Landmark, Percent } from "lucide-react";
import type {
  CalculatorValidationResult,
  EmiCalculationResult,
} from "../types/calculator";
import { formatINR } from "../utils/currency";

interface ResultCardsProps {
  result: EmiCalculationResult | null;
  validation: CalculatorValidationResult;
}

export function ResultCards({ result, validation }: ResultCardsProps) {
  if (!result || !validation.isValid) {
    const invalidFields: string[] = [];
    if (!validation.loanAmount.isValid) invalidFields.push("loan amount");
    if (!validation.annualRate.isValid) invalidFields.push("interest rate");
    if (!validation.tenure.isValid) invalidFields.push("loan tenure");

    return (
      <section
        className="card results-card"
        aria-labelledby="results-heading"
      >
        <div className="card-header">
          <div>
            <h2 id="results-heading" className="card-title">
              Repayment Breakdown
            </h2>
            <p className="card-subtitle">
              Calculated figures update automatically for valid inputs.
            </p>
          </div>
        </div>

        <div className="results-empty-state" role="status" aria-live="polite">
          <div className="empty-state-icon" aria-hidden="true">
            <AlertTriangle size={22} />
          </div>
          <h3 className="empty-state-title">
            Waiting for valid {invalidFields.join(", ")}
          </h3>
          <p className="empty-state-description">
            Correct the highlighted input{" "}
            {invalidFields.length === 1 ? "field" : "fields"} to calculate your
            Monthly EMI, Total Interest, and Total Payment.
          </p>

          <div className="placeholder-metrics" aria-hidden="true">
            <div className="placeholder-metric">
              <span>Monthly EMI</span>
              <strong>—</strong>
            </div>
            <div className="placeholder-metric">
              <span>Total Interest</span>
              <strong>—</strong>
            </div>
            <div className="placeholder-metric">
              <span>Total Payment</span>
              <strong>—</strong>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const principalShare =
    result.totalPayment > 0
      ? (result.principal / result.totalPayment) * 100
      : 100;
  const interestShare = Math.max(0, 100 - principalShare);

  return (
    <section className="card results-card" aria-labelledby="results-heading">
      <div className="card-header">
        <div>
          <h2 id="results-heading" className="card-title">
            Repayment Breakdown
          </h2>
          <p className="card-subtitle">
            Based on {result.tenureMonths} monthly{" "}
            {result.tenureMonths === 1 ? "instalment" : "instalments"}
          </p>
        </div>
      </div>

      <div className="results-stack" aria-live="polite">
        <article className="metric-card metric-card--primary">
          <div className="metric-top">
            <span className="metric-label">Monthly EMI</span>
            <span className="metric-icon" aria-hidden="true">
              <IndianRupee size={17} />
            </span>
          </div>
          <p className="metric-value metric-value--primary" data-testid="monthly-emi-value">
            {formatINR(result.monthlyEmi)}
          </p>
          <p className="metric-caption">
            Payable every month for {result.tenureMonths}{" "}
            {result.tenureMonths === 1 ? "month" : "months"}
          </p>
        </article>

        <div className="secondary-metrics">
          <article className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Total Interest</span>
              <span className="metric-icon metric-icon--muted" aria-hidden="true">
                <Percent size={16} />
              </span>
            </div>
            <p className="metric-value" data-testid="total-interest-value">
              {formatINR(result.totalInterest)}
            </p>
            <p className="metric-caption">
              {interestShare.toFixed(1)}% of total repayment
            </p>
          </article>

          <article className="metric-card">
            <div className="metric-top">
              <span className="metric-label">Total Payment</span>
              <span className="metric-icon metric-icon--muted" aria-hidden="true">
                <Landmark size={16} />
              </span>
            </div>
            <p className="metric-value" data-testid="total-payment-value">
              {formatINR(result.totalPayment)}
            </p>
            <p className="metric-caption">Principal plus total interest</p>
          </article>
        </div>

        <div className="ratio-breakdown">
          <div className="ratio-header">
            <span className="ratio-title">Principal vs. Interest Share</span>
            <span className="ratio-percentages">
              {principalShare.toFixed(1)}% principal ·{" "}
              {interestShare.toFixed(1)}% interest
            </span>
          </div>
          <div
            className="ratio-bar"
            role="img"
            aria-label={`Principal is ${principalShare.toFixed(
              1
            )}% and interest is ${interestShare.toFixed(1)}% of total payment`}
          >
            <div
              className="ratio-bar-principal"
              style={{ width: `${principalShare}%` }}
            />
            <div
              className="ratio-bar-interest"
              style={{ width: `${interestShare}%` }}
            />
          </div>
          <div className="ratio-legend">
            <span className="legend-item">
              <span className="legend-dot legend-dot--principal" aria-hidden="true" />
              Principal ({formatINR(result.principal)})
            </span>
            <span className="legend-item">
              <span className="legend-dot legend-dot--interest" aria-hidden="true" />
              Interest ({formatINR(result.totalInterest)})
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
