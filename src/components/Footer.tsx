import { ExternalLink } from "lucide-react";

const GITHUB_REPO_URL =
  "https://github.com/YashChaudhari999/credit-samadhaan-loan-emi-calculator";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <p className="footer-disclaimer">
          Displayed figures are estimates for informational planning only;
          actual lender terms, fees, and repayment schedules may differ.
        </p>

        <div className="footer-meta">
          <p className="footer-attribution">
            Built by <strong>Yash Chaudhari</strong> for Credit Samadhaan
            frontend assessment
          </p>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-github-link"
          >
            <span>GitHub Repository</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
