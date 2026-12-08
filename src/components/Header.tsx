import { Calculator } from "lucide-react";

export function Header() {
  return (
    <header className="site-header">
      <div className="header-glow" aria-hidden="true" />
      <div className="container header-inner">
        <div className="header-content">
          <div className="header-pill">
            <span className="header-pill-dot" aria-hidden="true" />
            <span>Frontend assessment project for Credit Samadhaan</span>
          </div>

          <div className="header-title-row">
            <div className="brand-mark" aria-hidden="true">
              <Calculator size={22} strokeWidth={2.1} />
            </div>
            <div>
              <h1 className="header-title">Loan EMI Calculator</h1>
              <p className="header-subtitle">
                Instant monthly EMI, total interest, and repayment estimates in
                Indian Rupees — calculated in your browser.
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
