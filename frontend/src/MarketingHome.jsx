import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "./api.js";
import usePageMeta from "./site/usePageMeta.js";
import useReveal from "./site/useReveal.js";
import { articles, bookingPathFor, galleryItems, serviceImages } from "./site/siteData.js";

function slugify(value) {
  return String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
}

function ServiceTicker({ services }) {
  const [paused, setPaused] = useState(false);
  const repeatedServices = [...services, ...services];

  function pauseOnFocus() {
    setPaused(true);
  }

  function resumeOnBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false);
  }

  return (
    <div className="service-ticker-shell" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocusCapture={pauseOnFocus} onBlurCapture={resumeOnBlur}>
      <div className="service-ticker-tools">
        <p>Every service begins with a conversation about what works for you.</p>
        <button type="button" className="ticker-pause" onClick={() => setPaused(value => !value)}
          aria-pressed={paused}>{paused ? "Play movement" : "Pause movement"}</button>
      </div>
      <div className={`service-ticker ${paused ? "paused" : ""}`} aria-label="Featured salon services">
        <div className="service-ticker-track">
          {repeatedServices.map((service, index) => {
            const duplicate = index >= services.length;
            const serviceIndex = index % services.length;
            return (
              <article className="service-ticker-card" key={`${service.id}-${duplicate ? "copy" : "original"}`}
                aria-hidden={duplicate} inert={duplicate}>
                <Link to={`/services/${slugify(service.name)}`} tabIndex={duplicate ? -1 : undefined}>
                  <span className="service-ticker-image">
                    <img src={serviceImages[serviceIndex % serviceImages.length]} alt="" loading="lazy" />
                    <span className="service-ticker-number">{String(serviceIndex + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="service-ticker-copy">
                    <span className="service-ticker-category">{service.category}</span>
                    <strong>{service.name}</strong>
                    <small>{service.durationMinutes} minutes <i /> from {money(service.price)}</small>
                  </span>
                  <span className="service-ticker-arrow" aria-hidden="true">↗</span>
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function MarketingHome({ user }) {
  const [services, setServices] = useState([]);
  const [stylists, setStylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  usePageMeta("Home", "Discover thoughtful hair services, meet the Studio Belle team and book a time that suits you.");
  useReveal(services.length + stylists.length);

  async function loadHighlights() {
    setLoading(true);
    setLoadError("");
    const results = await Promise.allSettled([
      api("/api/services"),
      api("/api/public/stylists")
    ]);
    const serviceResult = results[0];
    const stylistResult = results[1];
    if (serviceResult.status === "fulfilled") setServices(serviceResult.value);
    if (stylistResult.status === "fulfilled") setStylists(stylistResult.value);
    const failures = results.filter(result => result.status === "rejected");
    if (failures.length) setLoadError(failures.map(result => result.reason.message).join(" "));
    setLoading(false);
  }

  useEffect(() => {
    loadHighlights();
  }, []);

  const bookingPath = bookingPathFor(user);

  return (
    <div className="site-home">
      <section className="site-hero" aria-labelledby="site-hero-title">
        <img className="site-hero-image"
          src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=2200&q=88"
          alt="A calm, light-filled salon interior" fetchPriority="high" width="2200" height="1400" />
        <div className="site-hero-shade" />
        <div className="site-hero-copy">
          <p className="site-kicker"><span /> STUDIO BELLE · HAIR & BEAUTY</p>
          <h1 id="site-hero-title">A little more<br />you, in every way.</h1>
          <p>Considered hair, thoughtful people, and a studio made for feeling like yourself.</p>
          <div className="site-hero-actions">
            <Link className="button button-light" to={bookingPath}>Find your appointment <span aria-hidden="true">↗</span></Link>
            <Link className="site-text-link" to="/services">Explore our services <span aria-hidden="true">↓</span></Link>
          </div>
        </div>
        <div className="site-hero-index"><span>01</span><i /> A PLACE TO FEEL GOOD</div>
        <div className="site-hero-note"><span>STUDIO BELLE</span> HAIR · BEAUTY · YOU</div>
      </section>

      <section className="home-introduction" data-reveal>
        <div className="intro-index">SB <span>—</span> 01</div>
        <div>
          <p className="site-kicker">GOOD HAIR. GOOD ENERGY.</p>
          <h2>More than a moment<br />in the chair.</h2>
        </div>
        <div className="home-intro-copy">
          <p>We believe a good salon visit starts with being heard. Tell us what you have in mind, and we’ll make time to work out the details together.</p>
          <Link className="site-underlined-link" to="/about">A little about our approach <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="home-services" id="services" data-reveal>
        <div className="home-section-heading">
          <div><p className="site-kicker">THE STUDIO MENU</p><h2>Good work, made personal.</h2></div>
          <Link className="site-underlined-link" to="/services">Explore all services <span aria-hidden="true">↗</span></Link>
        </div>
        {loading && <div className="content-loading" role="status">Bringing the service menu together…</div>}
        {!loading && loadError && <div className="inline-error" role="alert">{loadError}<button type="button" onClick={loadHighlights}>Try again</button></div>}
        {!loading && !loadError && services.length > 0 && <ServiceTicker services={services} />}
        {!loading && !loadError && !services.length && <div className="content-empty">The salon menu is being prepared. Please check back soon.</div>}
      </section>

      <section className="home-promise" data-reveal>
        <div className="promise-image-wrap">
          <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=85"
            alt="A stylist at work in a contemporary salon" loading="lazy" width="1200" height="1000" />
          <span>TAKE A MOMENT FOR YOU</span>
        </div>
        <div className="promise-copy">
          <p className="site-kicker">THE STUDIO BELLE WAY</p>
          <h2>Come as you are.<br />Leave feeling more you.</h2>
          <p>A considered consultation, a skilled pair of hands and a little room to unwind. That is the kind of visit we want every guest to have.</p>
          <div className="promise-points">
            <div><span>01</span><p><strong>We listen first</strong><small>Your plans, preferences and everyday routine shape the appointment.</small></p></div>
            <div><span>02</span><p><strong>We make a plan together</strong><small>Choose the service and stylist that feel right for the moment.</small></p></div>
            <div><span>03</span><p><strong>We keep it personal</strong><small>Good work is thoughtful, practical and made to feel like you.</small></p></div>
          </div>
          <Link className="site-underlined-link" to="/about">Read our philosophy <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="home-team" data-reveal>
        <div className="home-section-heading">
          <div><p className="site-kicker">PEOPLE MAKE THE PLACE</p><h2>Meet the hands behind the work.</h2></div>
          <Link className="site-underlined-link" to="/team">Meet the whole team <span aria-hidden="true">↗</span></Link>
        </div>
        {loading && <div className="content-loading" role="status">Introducing the team…</div>}
        {!loading && !loadError && stylists.length > 0 && (
          <div className="home-team-grid">
            {stylists.slice(0, 3).map((stylist, index) => (
              <Link className={`home-stylist-card stylist-tone-${index % 3}`} to={`/team/${stylist.id}`} key={stylist.id}>
                <span className="stylist-monogram" aria-hidden="true">{stylist.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()}</span>
                <span className="stylist-index">STYLIST · {String(index + 1).padStart(2, "0")}</span>
                <strong>{stylist.name}</strong>
                <span className="stylist-specialty">{stylist.specialty}</span>
                <span className="stylist-card-arrow" aria-hidden="true">↗</span>
              </Link>
            ))}
          </div>
        )}
        {!loading && loadError && <p className="content-note">The team directory is temporarily unavailable.</p>}
      </section>

      <section className="home-gallery-preview" data-reveal>
        <div className="home-section-heading">
          <div><p className="site-kicker">A FEW IDEAS TO KEEP</p><h2>Find your next feeling.</h2></div>
          <Link className="site-underlined-link" to="/gallery">Explore the moodboard <span aria-hidden="true">↗</span></Link>
        </div>
        <p className="editorial-disclaimer">A style moodboard for inspiration — these images are not Studio Belle client work.</p>
        <div className="gallery-preview-grid">
          {galleryItems.slice(0, 4).map((item, index) => (
            <Link className={`gallery-preview-item preview-${index + 1}`} to="/gallery" key={item.id}>
              <img src={item.image} alt={item.alt} loading="lazy" width="900" height="1100" />
              <span>{item.title}<i aria-hidden="true">↗</i></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-values" data-reveal>
        <p className="site-kicker">WHAT MATTERS IN THE CHAIR</p>
        <h2>Good hair is personal.<br />So is good care.</h2>
        <div className="value-columns">
          <p>Expertise should make you feel at ease. We make space for the questions, the little details and the conversation that turns an idea into a plan.</p>
          <p>No two routines are alike. We’ll talk through what suits your hair and your day, then shape the appointment around the person wearing it.</p>
        </div>
        <Link className="button button-light" to="/about">Our approach to hair <span aria-hidden="true">↗</span></Link>
      </section>

      <section className="home-journal" data-reveal>
        <div className="home-section-heading">
          <div><p className="site-kicker">NOTES FROM THE STUDIO</p><h2>Good things to know.</h2></div>
          <Link className="site-underlined-link" to="/journal">Read the journal <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="home-journal-grid">
          {articles.slice(0, 3).map(article => (
            <Link className="journal-preview" to={`/journal/${article.slug}`} key={article.slug}>
              <span className="journal-preview-image"><img src={article.image} alt={article.alt} loading="lazy" width="800" height="560" /></span>
              <span className="journal-preview-meta">{article.category} <i /> {article.readMinutes} min read</span>
              <strong>{article.title}</strong>
              <span className="journal-preview-link">Read the story <i aria-hidden="true">↗</i></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-booking-cta" data-reveal>
        <p className="site-kicker">YOUR CHAIR IS WAITING</p>
        <h2>Let’s find a time<br />that feels like yours.</h2>
        <p>Choose your service and we’ll show you which stylists are free.</p>
        <Link className="button button-primary" to={bookingPath}>Book a visit <span aria-hidden="true">↗</span></Link>
      </section>
    </div>
  );
}
