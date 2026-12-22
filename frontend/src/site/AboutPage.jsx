import { Link } from "react-router-dom";
import PageIntro from "./PageIntro.jsx";
import usePageMeta from "./usePageMeta.js";
import useReveal from "./useReveal.js";
import { bookingPathFor } from "./siteData.js";

const principles = [
  ["01", "Listen before we begin", "A good result starts with understanding what you like, what you need and how you want to feel."],
  ["02", "Make the details matter", "Texture, time and everyday routine all belong in the conversation—not just the inspiration picture."],
  ["03", "Keep care personal", "There is no one-size-fits-all approach to hair. The plan should make sense for the person wearing it."]
];

export default function AboutPage({ user }) {
  usePageMeta("About Studio Belle", "Learn about the Studio Belle approach: thoughtful consultation, considered craft and personal care.");
  useReveal("about");

  return (
    <div className="content-page about-page">
      <PageIntro eyebrow="ABOUT STUDIO BELLE" title="A good salon visit stays with you."
        description="A place to slow down, talk things through and leave with a look that feels like your own."
        image="https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=1800&q=85"
        imageAlt="A light-filled salon with considered, modern details" />
      <section className="about-manifesto" data-reveal>
        <p className="site-kicker">OUR POINT OF VIEW</p>
        <h2>Good hair is not a trend to keep up with. It is a feeling you get to make your own.</h2>
        <p>Studio Belle is built around the conversation between a guest and a stylist. We believe great work is thoughtful, collaborative and considered long after the appointment ends.</p>
      </section>
      <section className="about-split" data-reveal>
        <div className="about-split-image">
          <img src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1100&q=85"
            alt="Salon chairs prepared for a thoughtful consultation" loading="lazy" width="1100" height="950" />
          <span>THE STUDIO, AT YOUR PACE</span>
        </div>
        <div className="about-split-copy">
          <p className="site-kicker">A PERSONAL APPROACH</p>
          <h2>First, we listen.</h2>
          <p>Before a service begins, there is time to talk about what brought you in. Bring a reference, describe what you want to change, or start with what you already like. There is no single right way to begin.</p>
          <p>From there, you and your stylist can make a plan that takes your hair, your routine and your comfort into account.</p>
          <Link className="site-underlined-link" to="/services">Explore the service menu <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="about-principles" data-reveal>
        <div className="about-principles-heading"><p className="site-kicker">THE BELLE STANDARD</p><h2>Small things.<br />A real difference.</h2></div>
        <div className="principle-list">{principles.map(([number, title, copy]) => (
          <article className="principle-item" key={number}><span>{number}</span><div><h3>{title}</h3><p>{copy}</p></div><i aria-hidden="true">↗</i></article>
        ))}</div>
      </section>
      <section className="about-approach" data-reveal>
        <div><p className="site-kicker">A LITTLE ABOUT THE PROCESS</p><h2>Clear from the first hello.</h2></div>
        <div className="about-approach-copy"><p>Choose a service and a time that suits you. We’ll show you which stylists are available, and you can share a note before you visit. When you arrive, your stylist can confirm the details with you before getting started.</p>
          <Link className="site-underlined-link" to="/faq">How appointments work <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
      <section className="about-studio-photo" data-reveal>
        <img src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1900&q=85"
          alt="A stylist making a final adjustment during a salon visit" loading="lazy" width="1900" height="900" />
        <div><p className="site-kicker">A PLACE TO FEEL GOOD</p><h2>Your time in the chair<br />belongs to you.</h2></div>
      </section>
      <section className="about-final-cta"><p className="site-kicker">WHEN YOU’RE READY</p><h2>We’ll be here.</h2>
        <Link className="button button-primary" to={bookingPathFor(user)}>Find a time <span aria-hidden="true">↗</span></Link></section>
    </div>
  );
}
