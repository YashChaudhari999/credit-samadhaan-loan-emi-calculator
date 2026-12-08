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
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="calc-svg"
              >
                <rect width="16" height="20" x="4" y="2" rx="2" />
                <line x1="8" x2="16" y1="6" y2="6" className="calc-screen" />
                <line x1="16" x2="16" y1="14" y2="18" className="calc-key calc-key--6" />
                <path d="M16 10h.01" className="calc-key calc-key--3" />
                <path d="M12 10h.01" className="calc-key calc-key--2" />
                <path d="M8 10h.01" className="calc-key calc-key--1" />
                <path d="M12 14h.01" className="calc-key calc-key--5" />
                <path d="M8 14h.01" className="calc-key calc-key--4" />
                <path d="M12 18h.01" className="calc-key calc-key--5" />
                <path d="M8 18h.01" className="calc-key calc-key--4" />
              </svg>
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
