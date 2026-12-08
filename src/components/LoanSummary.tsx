import { useState } from "react";
import { ChevronDown, Info } from "lucide-react";
import type { EmiCalculationResult, TenureUnit } from "../types/calculator";
import { formatINR } from "../utils/currency";
import { calculateAmortizationSchedule } from "../utils/emi";

interface LoanSummaryProps {
  result: EmiCalculationResult | null;
  tenureUnit: TenureUnit;
}

function getTenureSummaryParts(
  tenureMonths: number,
  unit: TenureUnit
): { primary: string; secondary: string | null } {
  const monthsText = `${tenureMonths} ${
    tenureMonths === 1 ? "month" : "months"
  }`;

  if (unit === "years") {
    const years = tenureMonths / 12;
    const yearsText = `${years} ${years === 1 ? "year" : "years"}`;
    return { primary: yearsText, secondary: `(${monthsText})` };
  }

  if (tenureMonths >= 12 && tenureMonths % 12 === 0) {
    const years = tenureMonths / 12;
    const yearsText = `${years} ${years === 1 ? "year" : "years"}`;
    return { primary: monthsText, secondary: `(${yearsText})` };
  }

  return { primary: monthsText, secondary: null };
}

export function LoanSummary({ result, tenureUnit }: LoanSummaryProps) {
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);

  const schedule =
    result && isScheduleOpen
      ? calculateAmortizationSchedule({
          principal: result.principal,
          annualRate: result.annualRate,
          tenureMonths: result.tenureMonths,
        })
      : [];

  const formattedPrincipal = result ? formatINR(result.principal) : "";
  const isLongSummary = formattedPrincipal.length >= 14;
  const tenureSummary = result
    ? getTenureSummaryParts(result.tenureMonths, tenureUnit)
    : null;

  return (
    <section className="summary-band" aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="summary-heading">
        Loan summary &amp; assumptions
      </h2>

      {result ? (
        <dl
          className={`summary-columns ${
            isLongSummary ? "summary-columns--wide" : ""
          }`}
        >
          <div className="summary-column">
            <dt className="summary-term">Principal</dt>
            <dd
              className="summary-detail summary-detail--nowrap"
              data-testid="summary-principal"
            >
              {formattedPrincipal}
            </dd>
          </div>
          <div className="summary-column">
            <dt className="summary-term">Annual rate</dt>
            <dd
              className="summary-detail summary-detail--nowrap"
              data-testid="summary-rate"
            >
              {result.annualRate}% p.a.
            </dd>
          </div>
          <div className="summary-column">
            <dt className="summary-term">Tenure</dt>
            <dd
              className="summary-detail summary-detail--tenure"
              data-testid="summary-tenure"
            >
              <span className="summary-phrase">{tenureSummary?.primary}</span>
              {tenureSummary?.secondary && (
                <>
                  {" "}
                  <span className="summary-phrase">
                    {tenureSummary.secondary}
                  </span>
                </>
              )}
            </dd>
          </div>
        </dl>
      ) : (
        <p className="summary-empty-note">
          Loan summary parameters display once all inputs are valid.
        </p>
      )}

      <div className="assumptions-note">
        <Info size={15} className="assumptions-icon" aria-hidden="true" />
        <p className="assumptions-text">
          Assumes a fixed annual interest rate and monthly reducing-balance
          repayments. Internal calculations run at full precision and displayed
          INR figures are rounded to two decimal places.
        </p>
      </div>

      {result && (
        <div className="schedule-disclosure">
          <button
            type="button"
            className="schedule-toggle"
            aria-expanded={isScheduleOpen}
            aria-controls="amortization-schedule-panel"
            onClick={() => setIsScheduleOpen((prev) => !prev)}
          >
            <span className="swap-label-stack">
              <span className="swap-label-sizer" aria-hidden="true">
                View year-by-year schedule
              </span>
              <span className="swap-label-sizer" aria-hidden="true">
                Hide year-by-year schedule
              </span>
              <span
                key={isScheduleOpen ? "hide" : "show"}
                className="swap-label-active"
              >
                {isScheduleOpen
                  ? "Hide year-by-year schedule"
                  : "View year-by-year schedule"}
              </span>
            </span>
            <ChevronDown
              size={16}
              className={`schedule-chevron ${
                isScheduleOpen ? "schedule-chevron--open" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          <div
            id="amortization-schedule-panel"
            className={`disclosure-panel ${
              isScheduleOpen ? "disclosure-panel--open" : ""
            }`}
            aria-hidden={!isScheduleOpen}
          >
            <div className="disclosure-inner">
              {isScheduleOpen && (
                <div className="schedule-table-wrap">
                  <table className="schedule-table">
                    <thead>
                      <tr>
                        <th scope="col">Year</th>
                        <th scope="col">Principal</th>
                        <th scope="col">Interest</th>
                        <th scope="col">Closing balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {schedule.map((row) => (
                        <tr key={row.year}>
                          <td>
                            Year {row.year}
                            {row.monthsInPeriod < 12 && (
                              <span className="schedule-months-note">
                                {" "}
                                ({row.monthsInPeriod}m)
                              </span>
                            )}
                          </td>
                          <td>{formatINR(row.principalPaid)}</td>
                          <td className="schedule-interest-cell">
                            {formatINR(row.interestPaid)}
                          </td>
                          <td>{formatINR(row.closingBalance)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
