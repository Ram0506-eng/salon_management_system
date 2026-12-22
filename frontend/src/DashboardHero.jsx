function dateLabel() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long", month: "long", day: "numeric"
  }).format(new Date());
}

export default function DashboardHero({
  role, name, appointmentsToday, availableStylists, onPrimary, onSecondary
}) {
  const firstName = name.split(" ")[0];
  const content = {
    ADMIN: {
      kicker: "STUDIO BELLE · DAILY BRIEFING",
      title: "A beautiful day starts with a well-run studio.",
      description: "Your team, appointments and studio essentials—together in one considered view.",
      primary: "Create appointment",
      secondary: "Meet the team",
      metric: "Stylists available"
    },
    STYLIST: {
      kicker: `YOUR STUDIO · ${dateLabel().toUpperCase()}`,
      title: `Your craft, ${firstName}. Your day.`,
      description: "Your schedule and availability, ready when you are.",
      primary: "Update availability",
      secondary: "View my schedule",
      metric: "Appointments today"
    },
    CLIENT: {
      kicker: `A MOMENT FOR YOU · ${dateLabel().toUpperCase()}`,
      title: `Make time for you, ${firstName}.`,
      description: "A thoughtful service, the right stylist, and a little space in your day.",
      primary: "Find your appointment",
      secondary: "Your visits",
      metric: "Appointments today"
    }
  }[role];

  return (
    <section className={`dashboard-hero dashboard-hero-${role.toLowerCase()}`} aria-labelledby="dashboard-hero-title">
      <div className="dashboard-hero-copy">
        <p className="site-kicker">{content.kicker}</p>
        <h1 id="dashboard-hero-title">{content.title}</h1>
        <p className="dashboard-hero-description">{content.description}</p>
        <div className="dashboard-hero-actions">
          <button className="button button-primary" type="button" onClick={onPrimary}>{content.primary}<span aria-hidden="true">↗</span></button>
          <button className="dashboard-hero-link" type="button" onClick={onSecondary}>{content.secondary}<span aria-hidden="true">→</span></button>
        </div>
      </div>
      <div className="dashboard-hero-aside" aria-label="Today's studio summary">
        <span className="hero-aside-label">{role === "ADMIN" ? "ON THE FLOOR" : "YOUR DAY"}</span>
        <strong>{role === "ADMIN" ? availableStylists : appointmentsToday}</strong>
        <span className="hero-aside-detail">{content.metric}</span>
        <span className="hero-aside-date">{dateLabel()}</span>
        <span className="hero-aside-mark" aria-hidden="true">SB</span>
      </div>
      <span className="dashboard-hero-orbit dashboard-hero-orbit-one" aria-hidden="true" />
      <span className="dashboard-hero-orbit dashboard-hero-orbit-two" aria-hidden="true" />
    </section>
  );
}
