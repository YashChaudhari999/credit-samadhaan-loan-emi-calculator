import { AlertTriangle, IndianRupee } from "lucide-react";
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
        className="statement-band statement-band--empty"
        aria-labelledby="results-heading"
      >
        <div className="empty-state" role="status" aria-live="polite">
          <div className="empty-header">
            <span className="empty-icon" aria-hidden="true">
              <AlertTriangle size={18} />
            </span>
            <div>
              <h2 id="results-heading" className="empty-title">
                Enter valid {invalidFields.join(" and ")} to view EMI
              </h2>
              <p className="empty-description">
                Calculation pauses until all inputs fall within the supported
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

  const principalShare =
    result.totalPayment > 0
      ? (result.principal / result.totalPayment) * 100
      : 100;
  const interestShare = Math.max(0, 100 - principalShare);

  return (
    <section className="statement-band" aria-labelledby="results-heading">
      {/* Band 1: Commanding Monthly EMI Focal Banner */}
      <div className="emi-banner" aria-live="polite">
        <div className="emi-banner-top">
          <h2 id="results-heading" className="emi-banner-label">
            Monthly EMI
          </h2>
          <span className="emi-banner-icon" aria-hidden="true">
            <IndianRupee size={16} />
          </span>
        </div>

        <p className="emi-banner-amount" data-testid="monthly-emi-value">
          {formatINR(result.monthlyEmi)}
        </p>

        <p className="emi-banner-caption">
          Monthly instalment across {result.tenureMonths}{" "}
          {result.tenureMonths === 1 ? "month" : "months"}
        </p>
      </div>

      {/* Band 2: Clean Open Two-Column Financial KPIs */}
      <div className="kpi-pair">
        <article className="kpi-item">
          <h3 className="kpi-label">Total Interest</h3>
          <p
            className="kpi-value kpi-value--teal"
            data-testid="total-interest-value"
          >
            {formatINR(result.totalInterest)}
          </p>
          <p className="kpi-sub">{interestShare.toFixed(1)}% of total payment</p>
        </article>

        <article className="kpi-item">
          <h3 className="kpi-label">Total Payment</h3>
          <p className="kpi-value" data-testid="total-payment-value">
            {formatINR(result.totalPayment)}
          </p>
          <p className="kpi-sub">Principal plus total interest</p>
        </article>
      </div>

      {/* Band 3: Sleek Repayment Split Bar */}
      <div className="split-meter">
        <div
          className="split-track"
          role="img"
          aria-label={`Principal accounts for ${principalShare.toFixed(
            1
          )}% and interest accounts for ${interestShare.toFixed(
            1
          )}% of total repayment`}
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
            <span className="split-legend-amount">
              {formatINR(result.principal)}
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
            <span className="split-legend-amount">
              {formatINR(result.totalInterest)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
