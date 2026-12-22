import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageIntro from "./PageIntro.jsx";
import { ErrorState, LoadingState } from "./PageState.jsx";
import useApiResource from "./useApiResource.js";
import usePageMeta from "./usePageMeta.js";
import useReveal from "./useReveal.js";
import { slugify } from "./siteData.js";

function localDateTimeValue() {
  const next = new Date(Date.now() + 30 * 60 * 1000);
  next.setMinutes(Math.ceil(next.getMinutes() / 15) * 15, 0, 0);
  return new Date(next.getTime() - next.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function BookingPage({ user }) {
  const navigate = useNavigate();
  const { data: services, loading, error, reload } = useApiResource("/api/services");
  const query = new URLSearchParams(window.location.search);
  const serviceSlug = query.get("service") || "";
  const [serviceId, setServiceId] = useState("");
  const [startsAt, setStartsAt] = useState(() => query.get("startsAt") || "");
  useReveal(services?.length || 0);
  usePageMeta("Book a visit", "Choose a salon service and a preferred appointment time. Your booking is confirmed after you complete it in your account.");

  const selectedService = (services || []).find(item => String(item.id) === serviceId)
    || (services || []).find(item => slugify(item.name) === serviceSlug);
  const canBook = !user || user.role === "CLIENT" || user.role === "ADMIN";

  function continueToAccount(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity() || !selectedService || !startsAt) return;
    if (user?.role === "STYLIST") return;
    const route = user ? user.role === "ADMIN" ? "/app/dashboard" : "/app/book" : "/app/book";
    const state = {
      from: { pathname: route, search: `?service=${encodeURIComponent(slugify(selectedService.name))}&startsAt=${encodeURIComponent(startsAt)}` }
    };
    if (user) {
      navigate(`${route}?service=${encodeURIComponent(slugify(selectedService.name))}&startsAt=${encodeURIComponent(startsAt)}`);
      return;
    }
    navigate("/register", { state });
  }

  return (
    <div className="content-page booking-page">
      <PageIntro eyebrow="MAKE IT YOUR MOMENT" title="Let’s find a time that works."
        description="Choose a service and a preferred time. We’ll show you which stylists are available before you confirm your appointment." />
      <section className="booking-layout">
        <div className="booking-form-panel" data-reveal>
          <div className="booking-step-heading"><span>01</span><div><p className="site-kicker">YOUR APPOINTMENT</p><h2>Start with the details.</h2></div></div>
          {loading && <LoadingState>Loading the current service menu…</LoadingState>}
          {error && <ErrorState message={error} onRetry={reload} />}
          {!loading && !error && !services.length && <p className="content-empty">The salon menu is not available yet. Please check back soon.</p>}
          {user?.role === "STYLIST" && <div className="booking-stylist-note"><p className="site-kicker">FOR THE STUDIO TEAM</p><h2>Manage your day.</h2><p>Stylist accounts are for managing your schedule and availability. For a personal appointment, please contact the salon directly.</p><Link className="button button-primary" to="/app/availability">Update my availability</Link></div>}
          {!loading && !error && services.length > 0 && canBook && <form className="booking-choice-form" onSubmit={continueToAccount}>
            <label>Choose a service
              <select value={selectedService?.id || ""} onChange={event => {
                setServiceId(event.target.value);
              }} required>
                <option value="">Choose from the salon menu</option>
                {services.map(service => <option value={service.id} key={service.id}>{service.name} · {service.durationMinutes} min</option>)}
              </select>
            </label>
            {selectedService && <div className="booking-selected-service">
              <span>{selectedService.category}</span><strong>{selectedService.name}</strong>
              <small>{selectedService.durationMinutes} minutes · ${Number(selectedService.price).toFixed(2)}</small>
              <Link to={`/services/${slugify(selectedService.name)}`}>Read service details <span aria-hidden="true">↗</span></Link>
            </div>}
            <label>Your preferred date and time
              <input type="datetime-local" value={startsAt} min={localDateTimeValue()} required
                onChange={event => setStartsAt(event.target.value)} />
            </label>
            <p className="booking-hint">The available stylist list is checked after you sign in. Your appointment is not confirmed until you submit the final booking.</p>
            <div className="booking-form-actions">
              {user
                ? <button className="button button-primary" type="submit">Continue to booking <span aria-hidden="true">↗</span></button>
                : <button className="button button-primary" type="submit">Continue to your account <span aria-hidden="true">↗</span></button>}
            </div>
          </form>}
          {!user && !loading && <div className="booking-existing-account">Already have an account? <Link to="/sign-in">Sign in</Link></div>}
        </div>
        <aside className="booking-aside" data-reveal>
          <img src="https://images.unsplash.com/photo-1559599101-f09722fb4948?auto=format&fit=crop&w=900&q=85"
            alt="Quiet salon details prepared for a guest" loading="lazy" width="900" height="1000" />
          <div className="booking-aside-copy"><p className="site-kicker">A GOOD PLACE TO BEGIN</p><h2>First, the conversation.</h2>
            <p>Share what you have in mind, choose a time and see which stylists are free. You can leave a note for the team in the booking form.</p>
            <Link to="/faq">How booking works <span aria-hidden="true">↗</span></Link></div>
        </aside>
      </section>
    </div>
  );
}
