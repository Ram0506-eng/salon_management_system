import { Link, useParams, useSearchParams } from "react-router-dom";
import PageIntro from "./PageIntro.jsx";
import Pagination, { updateListingParams } from "./Pagination.jsx";
import { EmptyState, ErrorState, LoadingState } from "./PageState.jsx";
import useApiResource from "./useApiResource.js";
import usePageMeta from "./usePageMeta.js";
import useReveal from "./useReveal.js";
import { bookingPathFor } from "./siteData.js";

function initials(name) {
  return String(name || "").split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
}

export function TeamPage({ user }) {
  const { data: stylists, loading, error, reload } = useApiResource("/api/public/stylists");
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const visibleStylists = (stylists || []).filter(stylist =>
    `${stylist.name} ${stylist.specialty}`.toLowerCase().includes(query.trim().toLowerCase()));
  usePageMeta("Our experts", "Meet the Studio Belle stylists and explore their salon specialties.");
  useReveal(visibleStylists.length);

  return (
    <div className="content-page team-page">
      <PageIntro eyebrow="PEOPLE MAKE THE PLACE" title="Meet the people behind the work."
        description="Every good appointment starts with a good conversation. Get to know the team and the specialties they bring to the studio."
        image="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1800&q=85"
        imageAlt="A stylist preparing a salon workstation" />
      <section className="team-introduction" data-reveal>
        <p className="site-kicker">THE STUDIO TEAM</p>
        <h2>Good hands.<br />Good listeners.</h2>
        <p>Our stylists’ specialties are listed below. Availability changes throughout the week, so choose a service and a time to see who is free for your visit.</p>
      </section>
      {loading && <LoadingState>Introducing the team…</LoadingState>}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && !error && <section className="listing-section" id="listing-results">
        <div className="listing-header"><div><p className="site-kicker">OUR PEOPLE</p><h2>Find your stylist</h2></div>
          <label className="listing-search"><span aria-hidden="true">⌕</span>
            <input type="search" value={query} placeholder="Search names or specialties" aria-label="Search stylists"
              onChange={event => updateListingParams(searchParams, setSearchParams, { q: event.target.value })} />
          </label>
        </div>
        {!visibleStylists.length
          ? <EmptyState title={stylists?.length ? "No stylists match that search." : "The team directory is taking a moment."}>
              {stylists?.length ? "Try a different name or specialty." : "Please check back soon."}
            </EmptyState>
          : <Pagination items={visibleStylists} label="stylists">
            {pageItems => <div className="team-directory-grid">
              {pageItems.map((stylist, index) => (
          <Link className={`team-directory-card team-portrait-tone-${index % 4}`} to={`/team/${stylist.id}`} key={stylist.id}>
            <div className="team-directory-portrait">
              <span className="team-monogram" aria-hidden="true">{initials(stylist.name)}</span>
              <span className="team-directory-index">STYLIST · {String(index + 1).padStart(2, "0")}</span>
              <span className="team-directory-arrow" aria-hidden="true">↗</span>
            </div>
            <div className="team-directory-copy"><p>{stylist.specialty}</p><h2>{stylist.name}</h2><span>Meet your stylist <i aria-hidden="true">↗</i></span></div>
          </Link>
              ))}
            </div>}
          </Pagination>}
      </section>}
      <section className="team-booking-cta"><p className="site-kicker">FIND YOUR FIT</p><h2>Let the service guide you to the right stylist.</h2><Link className="button button-primary" to={bookingPathFor(user)}>See available times <span aria-hidden="true">↗</span></Link></section>
    </div>
  );
}

export function StylistPage({ user }) {
  const { stylistId } = useParams();
  const { data: stylists, loading, error, reload } = useApiResource("/api/public/stylists");
  const stylist = (stylists || []).find(item => String(item.id) === stylistId);
  usePageMeta(stylist?.name || "Stylist profile", stylist?.specialty || "Meet the Studio Belle team.");
  useReveal(stylist?.id);

  if (loading) return <div className="content-page"><LoadingState>Opening the stylist profile…</LoadingState></div>;
  if (error) return <div className="content-page"><ErrorState message={error} onRetry={reload} /></div>;
  if (!stylist) return <div className="content-page"><EmptyState title="We couldn’t find that stylist."><Link to="/team">Return to the team</Link></EmptyState></div>;
  return (
    <div className="content-page stylist-profile-page">
      <PageIntro eyebrow="A STUDIO BELLE STYLIST" title={stylist.name}
        description={stylist.specialty}
        breadcrumbs={[["Our experts", "/team"], [stylist.name]]}
        action={<Link className="button button-light" to={bookingPathFor(user)}>Find a time <span aria-hidden="true">↗</span></Link>} />
      <section className="stylist-profile-story" data-reveal>
        <div className="stylist-profile-monogram" aria-hidden="true">{initials(stylist.name)}</div>
        <div><p className="site-kicker">THE APPOINTMENT</p><h2>Start with what feels right to you.</h2>
          <p>{stylist.name}’s listed specialty is <strong>{stylist.specialty}</strong>. Share what you have in mind when booking, then take a moment together to agree on the details before the service begins.</p>
          <Link className="site-underlined-link" to={bookingPathFor(user)}>Book with {stylist.name.split(" ")[0]} <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="stylist-profile-note"><p className="site-kicker">A NOTE ON AVAILABILITY</p><p>Availability can change during the day. The booking page always shows the current openings for your selected service and time.</p></section>
    </div>
  );
}
