import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import logo from "@/assets/original-logo.png.asset.json";

const LOGO_ALT = "Am I Eligible? — Find opportunities that fit you";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useLocation({ select: (l) => l.pathname });
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="site-header">
      <Link className="brand" to="/">
        <img className="brand-logo" src={logo.url} alt={LOGO_ALT} width={98} height={101} />
      </Link>
      <button
        type="button"
        className="menu-toggle"
        aria-label={open ? "Close navigation" : "Open navigation"}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "×" : "☰"}
      </button>
      <nav className={`nav${open ? " open" : ""}`}>
        <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "active" }}>
          Home
        </Link>
        <Link to="/match" activeProps={{ className: "active" }}>
          Match me
        </Link>
        <Link
          to="/opportunities"
          activeOptions={{ includeSearch: false }}
          activeProps={{ className: "active" }}
        >
          Explore opportunities
        </Link>
        <Link to="/opportunities" search={{ type: "job" }}>
          Jobs
        </Link>
        <Link to="/" hash="how-it-works">
          How it works
        </Link>
        <Link to="/partners" hash="model">
          Partner model
        </Link>
        <Link className="nav-cta" to="/match">
          Build my opportunity map <span>↗</span>
        </Link>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-top">
        <Link className="brand footer-brand" to="/">
          <img
            className="brand-logo"
            src={logo.url}
            alt={LOGO_ALT}
            width={98}
            height={101}
            loading="lazy"
          />
        </Link>
        <p>
          A clearer path to what’s next.
          <br />
          For students, graduates and job seekers across Pakistan.
        </p>
        <div className="footer-links">
          <Link to="/match">Match me</Link>
          <Link to="/opportunities">Explore opportunities</Link>
          <Link to="/partners">For partners</Link>
          <Link to="/partners" hash="model">
            Our model
          </Link>
          <Link to="/privacy">Privacy</Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 Am I Eligible? · Student project prototype</span>
        <span>
          Suggestions are a starting point. Always confirm details with the official provider.
        </span>
      </div>
    </footer>
  );
}
