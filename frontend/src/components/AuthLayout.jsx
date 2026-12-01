import React from "react";
import { Link } from 'react-router-dom';

export default function AuthLayout({ children, eyebrow, headline, description, footer }) {
  return (
    <main className="auth-shell">
      <aside className="auth-editorial" aria-label="About Commonplace">
        <Link className="wordmark" to="/login" aria-label="Commonplace home">
          <span className="wordmark-mark" aria-hidden="true">c.</span>
          <span>commonplace</span>
        </Link>

        <div className="editorial-copy">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{headline}</h1>
          <p className="editorial-description">{description}</p>
        </div>

        <div className="editorial-note">
          <span className="note-rule" />
          <span>A quieter space for your work.</span>
          <span className="note-index">01 / 03</span>
        </div>
        <div className="editorial-coordinate" aria-hidden="true">EST. MMXXIV&nbsp;&nbsp; / &nbsp;&nbsp;INDEPENDENT BY DESIGN</div>
      </aside>

      <section className="auth-main">
        <div className="mobile-wordmark">
          <Link className="wordmark" to="/login">
            <span className="wordmark-mark" aria-hidden="true">c.</span>
            <span>commonplace</span>
          </Link>
        </div>
        <div className="auth-content">
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
        <p className="legal-note">By continuing, you agree to our <a href="#terms">Terms</a> and <a href="#privacy">Privacy Policy</a>.</p>
      </section>
    </main>
  );
}
