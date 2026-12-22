import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { api, refreshCsrfToken } from "./api.js";
import ThemeToggle from "./ThemeToggle.jsx";

export default function AuthScreen({ onAuthenticated, initialError = "", forceLogin = false, theme, onThemeToggle }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(initialError);
  const location = useLocation();
  const registering = !forceLogin && location.pathname === "/register";

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      if (registering) {
        await api("/api/auth/register", { method: "POST", body: JSON.stringify(values) });
      }
      const profile = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: values.email, password: values.password })
      });
      await refreshCsrfToken();
      const returnTo = location.state?.from;
      const destination = returnTo
        ? `${returnTo.pathname || "/app/dashboard"}${returnTo.search || ""}`
        : location.pathname.startsWith("/app")
          ? `${location.pathname}${location.search}`
          : registering ? "/app/book" : "/app/dashboard";
      onAuthenticated(profile, destination);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="auth-shell">
      <div className="auth-theme-control"><ThemeToggle theme={theme} onToggle={onThemeToggle} /></div>
      <section className="auth-card">
        <Link className="auth-back" to="/"><span aria-hidden="true">←</span> Back to Studio Belle</Link>
        <Link className="auth-brand" to="/">
          <span className="brand-mark">s</span>
          <span className="brand-copy"><strong>studio belle</strong><small>hair · beauty · you</small></span>
        </Link>
        <p className="eyebrow">{registering ? "YOUR NEXT CHAPTER" : "WELCOME BACK"}</p>
        <h1>{registering ? "Make time for you." : "A lovely day starts here."}</h1>
        <p className="auth-subtitle">
          {registering ? "Create your client account and book a little self-care." : "Sign in to your Studio Belle account."}
        </p>
        {error && <div className="auth-error" role="alert">{error}</div>}
        <form className="auth-form" onSubmit={submit}>
          {registering && <>
            <label>Full name<input name="name" autoComplete="name" maxLength="100" required /></label>
            <label>Phone number<input name="phone" type="tel" autoComplete="tel" maxLength="30" required /></label>
          </>}
          <label>Email address<input name="email" type="email" autoComplete="email" maxLength="180" required /></label>
          <label>Password<input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} minLength={registering ? 10 : undefined} maxLength="72" required /></label>
          {registering && <small className="password-hint">Use at least 10 characters.</small>}
          <button className="button button-primary auth-submit" type="submit" disabled={saving}>
            {saving ? "Please wait…" : registering ? "Create my account" : "Sign in"}
          </button>
        </form>
        {!forceLogin && <p className="auth-switch">
          {registering ? "Already have an account?" : "New to Studio Belle?"}
          <Link to={registering ? "/sign-in" : "/register"}>{registering ? "Sign in" : "Create a client account"}</Link>
        </p>}
        <p className="auth-footnote">Stylist accounts are securely created by your salon administrator.</p>
      </section>
      <aside className="auth-visual">
        <div className="auth-visual-flower">✳</div>
        <p className="eyebrow">YOUR LITTLE ESCAPE</p>
        <h2>Beautiful care.<br />Thoughtfully yours.</h2>
        <p>Find your stylist, choose your moment, and let us take care of the rest.</p>
        <div className="auth-visual-signature">Studio Belle <span>✦</span></div>
      </aside>
    </main>
  );
}
