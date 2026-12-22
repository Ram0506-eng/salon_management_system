import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import ThemeToggle from "../ThemeToggle.jsx";
import { bookingPathFor, salonDetails } from "./siteData.js";

const links = [
  ["/", "Home", true],
  ["/about", "About"],
  ["/services", "Services"],
  ["/team", "Our experts"],
  ["/gallery", "Gallery"],
  ["/journal", "Journal"],
  ["/contact", "Contact"]
];

export default function SiteLayout({ user, theme, onThemeToggle }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const bookingPath = bookingPathFor(user);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  function renderLinks(className = "") {
    return links.map(([to, label, exact]) => (
      <NavLink key={to} to={to} end={exact} className={({ isActive }) => `${className} ${isActive ? "active" : ""}`}>
        {label}
      </NavLink>
    ));
  }

  return (
    <div className="public-site">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-nav">
        <Link className="site-brand" to="/" aria-label="Studio Belle home">
          <span className="brand-mark">s</span>
          <span className="brand-copy"><strong>studio belle</strong><small>hair · beauty · you</small></span>
        </Link>
        <nav className="site-links" aria-label="Main navigation">{renderLinks()}</nav>
        <div className="site-actions">
          <ThemeToggle theme={theme} onToggle={onThemeToggle} />
          {user
            ? <button className="site-signin" type="button" onClick={() => navigate("/app")}>My studio</button>
            : <Link className="site-signin" to="/sign-in">Sign in</Link>}
          <Link className="button button-primary site-book" to={bookingPath}>Book a visit <span aria-hidden="true">↗</span></Link>
        </div>
        <button className={`mobile-menu-toggle ${menuOpen ? "open" : ""}`} type="button"
          aria-expanded={menuOpen} aria-controls="mobile-site-menu"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen(open => !open)}>
          <span /><span />
        </button>
        {menuOpen && <nav className="mobile-site-menu" id="mobile-site-menu" aria-label="Mobile navigation">
          {renderLinks("mobile-site-link")}
          <Link className="mobile-site-link" to="/faq">Frequently asked questions</Link>
          {user
            ? <button className="mobile-site-link" type="button" onClick={() => navigate("/app")}>My studio</button>
            : <Link className="mobile-site-link" to="/sign-in">Sign in</Link>}
          <Link className="button button-primary mobile-site-book" to={bookingPath}>Book a visit <span aria-hidden="true">↗</span></Link>
        </nav>}
      </header>

      <main className="site-page-transition" id="main-content" key={location.pathname}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="site-footer-brand">
          <Link className="site-brand" to="/"><span className="brand-mark">s</span><span className="brand-copy"><strong>studio belle</strong><small>hair · beauty · you</small></span></Link>
          <p>Thoughtful hair. A little time for you.</p>
        </div>
        <div className="site-footer-links">
          <div><span className="footer-label">EXPLORE</span><Link to="/services">Services</Link><Link to="/team">Our experts</Link><Link to="/gallery">Style notes</Link></div>
          <div><span className="footer-label">STUDIO</span><Link to="/about">Our approach</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQs</Link></div>
        </div>
        <div className="site-footer-contact">
          <span className="footer-label">COME BY</span>
          {salonDetails.address
            ? <a href={`https://maps.google.com/?q=${encodeURIComponent(salonDetails.address)}`} target="_blank" rel="noreferrer">{salonDetails.address}</a>
            : <span className="footer-placeholder">Studio address to be added</span>}
          {salonDetails.email && <a href={`mailto:${salonDetails.email}`}>{salonDetails.email}</a>}
          {salonDetails.phone && <a href={`tel:${salonDetails.phone.replace(/[^\d+]/g, "")}`}>{salonDetails.phone}</a>}
          <Link className="footer-book-link" to={bookingPath}>Find a time <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="site-footer-bottom">
          <span>© {new Date().getFullYear()} Studio Belle</span>
          <span>Made for good hair days.</span>
          <Link to="/sign-in">Client & team sign in</Link>
        </div>
      </footer>
    </div>
  );
}
