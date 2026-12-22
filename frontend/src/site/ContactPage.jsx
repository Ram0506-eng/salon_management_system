import { useState } from "react";
import { Link } from "react-router-dom";
import PageIntro from "./PageIntro.jsx";
import usePageMeta from "./usePageMeta.js";
import useReveal from "./useReveal.js";
import { salonDetails } from "./siteData.js";

export default function ContactPage() {
  const [status, setStatus] = useState("");
  usePageMeta("Contact", "Find contact details for Studio Belle or send the salon an enquiry.");
  useReveal("contact");

  function submitEnquiry(event) {
    event.preventDefault();
    if (!salonDetails.email) {
      setStatus("The studio contact email has not been configured yet. Please use the booking page for appointment requests.");
      return;
    }
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    const subject = encodeURIComponent(`Studio Belle enquiry from ${values.name}`);
    const body = encodeURIComponent(`Name: ${values.name}\nEmail: ${values.email}\nPhone: ${values.phone || "Not provided"}\n\n${values.message}`);
    window.location.href = `mailto:${salonDetails.email}?subject=${subject}&body=${body}`;
    setStatus("Your email app should open with this message. Review it there and send it to reach the studio.");
    form.reset();
  }

  return (
    <div className="content-page contact-page">
      <PageIntro eyebrow="COME SAY HELLO" title="A good conversation starts here."
        description="For appointment requests, the booking page is the quickest way to find an available time. For anything else, send the studio a note." />
      <section className="contact-grid" data-reveal>
        <div className="contact-details">
          <p className="site-kicker">THE PRACTICAL DETAILS</p><h2>Find the studio.</h2>
          <div className="contact-detail-list">
            <div><span>ADDRESS</span>{salonDetails.address
              ? <a href={`https://maps.google.com/?q=${encodeURIComponent(salonDetails.address)}`} target="_blank" rel="noreferrer">{salonDetails.address} <i aria-hidden="true">↗</i></a>
              : <p className="editable-placeholder">Add your salon address in the studio settings.</p>}</div>
            <div><span>PHONE</span>{salonDetails.phone
              ? <a href={`tel:${salonDetails.phone.replace(/[^\d+]/g, "")}`}>{salonDetails.phone}</a>
              : <p className="editable-placeholder">Add a public phone number in the studio settings.</p>}</div>
            <div><span>EMAIL</span>{salonDetails.email
              ? <a href={`mailto:${salonDetails.email}`}>{salonDetails.email}</a>
              : <p className="editable-placeholder">Add a public email to enable email enquiries.</p>}</div>
            <div><span>OPENING HOURS</span><p className={salonDetails.hours ? "" : "editable-placeholder"}>{salonDetails.hours || "Add your opening hours in the studio settings."}</p></div>
          </div>
          {salonDetails.address && <div className="map-panel">
            <iframe title="Map showing the Studio Belle address" loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(salonDetails.address)}&output=embed`} referrerPolicy="no-referrer-when-downgrade" />
          </div>}
        </div>
        <div className="contact-form-panel">
          <p className="site-kicker">SEND A NOTE</p><h2>What would you like to know?</h2>
          {!salonDetails.email && <p className="contact-config-note">Enquiry delivery is not configured. Set <code>VITE_SALON_CONTACT_EMAIL</code> to the salon’s real public email to enable this form.</p>}
          <form className="contact-form" onSubmit={submitEnquiry}>
            <label>Your name<input name="name" autoComplete="name" maxLength="100" required /></label>
            <label>Email address<input name="email" type="email" autoComplete="email" maxLength="180" required /></label>
            <label>Phone number <span>OPTIONAL</span><input name="phone" type="tel" autoComplete="tel" maxLength="30" /></label>
            <label>Your message<textarea name="message" rows="5" maxLength="1500" required /></label>
            <button type="submit" className="button button-primary" disabled={!salonDetails.email}>Prepare enquiry <span aria-hidden="true">↗</span></button>
            {status && <p className="contact-form-status" role="status">{status}</p>}
            <small>This opens your email app; your message is only sent when you send it there.</small>
          </form>
        </div>
      </section>
      <section className="contact-booking-note"><div><p className="site-kicker">LOOKING FOR AN APPOINTMENT?</p><h2>Choose your service and see the times available.</h2></div><Link className="button button-primary" to="/book">Book online <span aria-hidden="true">↗</span></Link></section>
    </div>
  );
}
