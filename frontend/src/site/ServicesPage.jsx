import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Pagination, { updateListingParams } from "./Pagination.jsx";
import PageIntro from "./PageIntro.jsx";
import { EmptyState, ErrorState, LoadingState } from "./PageState.jsx";
import useApiResource from "./useApiResource.js";
import usePageMeta from "./usePageMeta.js";
import useReveal from "./useReveal.js";
import { bookingPathFor, serviceImages, slugify } from "./siteData.js";

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
}

function ServiceCard({ service, index }) {
  const slug = slugify(service.name);
  return (
    <article className="service-list-card" data-reveal>
      <Link to={`/services/${slug}`} className="service-list-image">
        <img src={serviceImages[index % serviceImages.length]} alt={`${service.name} service inspiration`}
          loading="lazy" width="900" height="700" />
        <span className="service-list-image-label">{service.category}</span>
        <span className="service-list-arrow" aria-hidden="true">↗</span>
      </Link>
      <div className="service-list-copy">
        <p className="service-list-meta"><span>{service.category}</span><i />{service.durationMinutes} min</p>
        <h2><Link to={`/services/${slug}`}>{service.name}</Link></h2>
        <p className="service-list-description">{service.description || "Speak with your stylist about the finish you have in mind."}</p>
        <div className="service-list-bottom">
          <strong>{money(service.price)}</strong>
          <Link to={`/services/${slug}`} aria-label={`Read about ${service.name}`}>Discover service <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
    </article>
  );
}

export default function ServicesPage({ user }) {
  const { data: services, loading, error, reload } = useApiResource("/api/services");
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "All services";
  const sort = searchParams.get("sort") || "menu";
  usePageMeta("Services", "Browse Studio Belle's current service menu, with salon-set prices and appointment durations.");
  useReveal(services?.length || 0);

  const categories = useMemo(() => ["All services", ...new Set((services || []).map(service => service.category))], [services]);
  const visibleServices = useMemo(() => {
    let result = (services || []).filter(service => category === "All services" || service.category === category);
    const search = query.trim().toLowerCase();
    if (search) result = result.filter(service =>
      `${service.name} ${service.category} ${service.description || ""}`.toLowerCase().includes(search));
    if (sort === "price-low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "price-high") result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "name") result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [category, query, services, sort]);

  function setFilter(key, value) {
    updateListingParams(searchParams, setSearchParams, { [key]: value });
  }

  return (
    <div className="content-page services-page">
      <PageIntro eyebrow="THE STUDIO MENU" title="Good work, made personal."
        description="Take a look through the services currently offered at Studio Belle. Each one is listed with its salon-set price and estimated time." />
      <section className="service-editorial-intro" data-reveal>
        <p className="site-kicker">A GOOD PLACE TO BEGIN</p>
        <p>Not sure which service to choose? Start with the one that sounds closest to what you have in mind. You can leave a note when you book, and your stylist can talk through the details with you.</p>
        <Link className="site-underlined-link" to="/faq">How booking works <span aria-hidden="true">↗</span></Link>
      </section>
      <section className="listing-section" id="listing-results">
        <div className="listing-header">
          <div><p className="site-kicker">CURRENT MENU</p><h2>Find your service</h2></div>
          <label className="listing-search"><span aria-hidden="true">⌕</span>
            <input value={query} type="search" placeholder="Search services" aria-label="Search services"
              onChange={event => setFilter("q", event.target.value)} />
          </label>
        </div>
        {!loading && !error && <div className="listing-toolbar">
          <div className="category-pills" role="group" aria-label="Filter by service category">
            {categories.map(item => <button type="button" className={`category-pill ${item === category ? "active" : ""}`}
              key={item} aria-pressed={item === category} onClick={() => setFilter("category", item === "All services" ? "" : item)}>{item}</button>)}
          </div>
          <label className="sort-control">SORT
            <select value={sort} onChange={event => setFilter("sort", event.target.value)}>
              <option value="menu">Salon menu</option><option value="name">Name</option>
              <option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option>
            </select>
          </label>
        </div>}
        {loading && <LoadingState>Loading the salon menu…</LoadingState>}
        {error && <ErrorState message={error} onRetry={reload} />}
        {!loading && !error && visibleServices.length === 0 && <EmptyState title="No services match that search.">Try another term or choose a different category.</EmptyState>}
        {!loading && !error && visibleServices.length > 0 && (
          <Pagination items={visibleServices} label="services">
            {pageItems => <div className="service-list-grid">{pageItems.map(service => (
              <ServiceCard key={service.id} service={service} index={Math.max(0, services.indexOf(service))} />
            ))}</div>}
          </Pagination>
        )}
      </section>
      <section className="service-consultation-cta">
        <div><p className="site-kicker">A QUESTION BEFORE YOU BOOK?</p><h2>Start with a conversation.</h2><p>We’ll help you choose a service and a time that works.</p></div>
        <Link className="button button-primary" to={bookingPathFor(user)}>Plan a visit <span aria-hidden="true">↗</span></Link>
      </section>
    </div>
  );
}
