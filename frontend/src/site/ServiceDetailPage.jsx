import { Link, useParams } from "react-router-dom";
import PageIntro from "./PageIntro.jsx";
import { EmptyState, ErrorState, LoadingState } from "./PageState.jsx";
import useApiResource from "./useApiResource.js";
import usePageMeta from "./usePageMeta.js";
import useReveal from "./useReveal.js";
import { bookingPathFor, serviceImages, slugify } from "./siteData.js";

function money(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value || 0);
}

const serviceApproaches = {
  hair: {
    heading: "A shape that fits your day.",
    introduction: "Talk through the finish you like, how you usually wear your hair, and what feels manageable at home.",
    steps: [
      ["Talk it through", "Share what you would like to keep, change, or try. Your stylist can help set a comfortable direction."],
      ["Agree on the plan", "Discuss the shape and finish before the service begins, with room for questions along the way."],
      ["Make it your own", "Use the final conversation to ask about styling ideas that suit your everyday routine."]
    ]
  },
  color: {
    heading: "Find a tone that feels like you.",
    introduction: "Colour is personal. Bring a reference if you have one and talk about the result and upkeep you have in mind.",
    steps: [
      ["Share your references", "Talk about the tones and details you are drawn to, along with what you would rather avoid."],
      ["Set a realistic direction", "Your stylist can discuss the approach for your hair and answer questions before getting started."],
      ["Talk about aftercare", "Before you leave, ask which simple care steps make sense for the colour and routine you chose."]
    ]
  },
  nails: {
    heading: "A little care, thoughtfully finished.",
    introduction: "Start with the shape, finish, and small details you enjoy. The plan can be tailored to the look you want today.",
    steps: [
      ["Choose the details", "Talk through the shape and finish you would like, including any preferences for your visit."],
      ["Settle into the service", "Your nail artist can confirm the agreed details before beginning the appointment."],
      ["Leave with a care note", "Ask about simple ways to look after your chosen finish between visits."]
    ]
  },
  skin: {
    heading: "Begin with what your skin needs.",
    introduction: "Share what you would like from the appointment and any preferences that could help your therapist tailor the visit.",
    steps: [
      ["Share your priorities", "Talk through your goals and any sensitivities or questions before the service begins."],
      ["Agree on the approach", "Your therapist can explain the planned steps and make space for questions."],
      ["Keep your routine simple", "Ask which practical next steps suit the service and your existing routine."]
    ]
  },
  beauty: {
    heading: "Small details, considered carefully.",
    introduction: "Talk about the finish you prefer and the details you would like your stylist to keep in mind.",
    steps: [
      ["Describe your preference", "Share the shape or finish you have in mind, using a reference if it helps."],
      ["Confirm the details", "Your stylist can talk through the plan with you before the service begins."],
      ["Check the result together", "Take a moment to review the finish and ask any questions before you head out."]
    ]
  }
};

export default function ServiceDetailPage({ user }) {
  const { slug } = useParams();
  const { data: services, loading, error, reload } = useApiResource("/api/services");
  const service = (services || []).find(item => slugify(item.name) === slug);
  const serviceIndex = service ? services.indexOf(service) : 0;
  const approach = service ? serviceApproaches[String(service.category || "").toLowerCase()] : null;
  const related = service ? (services || []).filter(item => item.id !== service.id).slice(0, 3) : [];
  usePageMeta(service?.name || "Service details", service?.description || "Explore the Studio Belle service menu and find a time that works for you.");
  useReveal(service?.id);

  if (loading) return <div className="content-page"><LoadingState>Opening the service details…</LoadingState></div>;
  if (error) return <div className="content-page"><ErrorState message={error} onRetry={reload} /></div>;
  if (!service) return <div className="content-page"><EmptyState title="We couldn’t find that service."><Link to="/services">Return to the service menu</Link></EmptyState></div>;

  const bookingBase = bookingPathFor(user);
  const bookingPath = `${bookingBase}?service=${slug}`;
  return (
    <div className="content-page service-detail-page">
      <PageIntro eyebrow={service.category} title={service.name}
        description={service.description || "A service shaped around what you would like to achieve."}
        image={serviceImages[serviceIndex % serviceImages.length]} imageAlt={`${service.name} service inspiration`}
        breadcrumbs={[["Services", "/services"], [service.name]]}
        action={<Link className="button button-light" to={bookingPath}>Choose a time <span aria-hidden="true">↗</span></Link>} />
      <section className="service-detail-summary" data-reveal>
        <div><span className="detail-label">SALON PRICE</span><strong>{money(service.price)}</strong></div>
        <div><span className="detail-label">ESTIMATED TIME</span><strong>{service.durationMinutes} minutes</strong></div>
        <div><span className="detail-label">SERVICE</span><strong>{service.category}</strong></div>
      </section>
      <section className="service-detail-story" data-reveal>
        <p className="site-kicker">A THOUGHTFUL START</p>
        <h2>{approach?.heading || "Make it yours, together."}</h2>
        <div>
          <p>{service.description || `Your ${service.name.toLowerCase()} appointment begins with a conversation about the result you have in mind.`}</p>
          <p>{approach?.introduction || "Choose an available stylist and a time that suits you. Add a note to your booking, then talk through the details together before the service begins."}</p>
          <Link className="site-underlined-link" to={bookingPath}>Book this service <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="service-visit-steps" data-reveal>
        <p className="site-kicker">A FEW THINGS TO EXPECT</p>
        <div className="visit-step-grid">
          {(approach?.steps || [
            ["Choose a time", "Pick a date and see the stylists available for this service."],
            ["Share your notes", "Add anything you would like your stylist to know before you arrive."],
            ["Talk it through", "Use your consultation to agree on the details and feel comfortable with the plan."]
          ]).map(([title, description], index) => (
            <article key={title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{description}</p></article>
          ))}
        </div>
      </section>
      {related.length > 0 && <section className="related-services">
        <div className="home-section-heading"><div><p className="site-kicker">ALSO ON THE MENU</p><h2>Explore another service.</h2></div><Link className="site-underlined-link" to="/services">Full menu <span aria-hidden="true">↗</span></Link></div>
        <div className="related-service-grid">{related.map(item => (
          <Link className="related-service" to={`/services/${slugify(item.name)}`} key={item.id}>
            <img src={serviceImages[(services.indexOf(item)) % serviceImages.length]} alt="" loading="lazy" width="500" height="360" />
            <span>{item.category}</span><strong>{item.name}</strong><i aria-hidden="true">↗</i>
          </Link>
        ))}</div>
      </section>}
    </div>
  );
}
