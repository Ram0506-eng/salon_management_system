import { useState } from "react";
import { api } from "./api.js";

function localDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function AvailabilityPanel({ profile, onProfileChange, notify }) {
  const [availability, setAvailability] = useState(profile.availability || "FREE");
  const [until, setUntil] = useState(localDateTime(profile.unavailableUntil));
  const [note, setNote] = useState(profile.availabilityNote || "");
  const [saving, setSaving] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const unavailableUntil = availability !== "FREE" && until
      ? until.length === 16 ? `${until}:00` : until
      : null;
    try {
      await api("/api/staff/me/availability", {
        method: "PATCH",
        body: JSON.stringify({ availability, unavailableUntil, note })
      });
      onProfileChange(await api("/api/auth/me"));
      notify("Your availability has been updated.");
    } catch (error) {
      notify(error.message, true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="availability-layout">
      <section className="panel availability-current">
        <p className="eyebrow">YOUR STATUS</p>
        <div className={`availability-orb ${profile.availability?.toLowerCase() || "free"}`}><span>✳</span></div>
        <h2>{(profile.availability || "FREE").replace("_", " ")}</h2>
        <p>{profile.availability === "FREE" ? "You’re open for bookings." : profile.availabilityNote || "Your time is currently blocked for new bookings."}</p>
        {profile.unavailableUntil && <small>Available again {new Date(profile.unavailableUntil).toLocaleString()}</small>}
      </section>
      <section className="panel availability-form-panel">
        <div className="panel-header"><div className="panel-heading"><h2>Set your availability</h2><p>Clients only see you when you’re available for their chosen time.</p></div></div>
        <form className="availability-form" onSubmit={submit}>
          <fieldset className="availability-options">
            <legend>Choose your status</legend>
            {[
              ["FREE", "Free for bookings", "Let clients book an open appointment."],
              ["BUSY", "Busy", "Pause bookings while you’re occupied."],
              ["ON_LEAVE", "On leave", "Take yourself out of the booking list."]
            ].map(([value, label, detail]) => (
              <label key={value} className={`availability-option ${availability === value ? "selected" : ""}`}>
                <input type="radio" name="availability" value={value} checked={availability === value}
                  onChange={() => setAvailability(value)} />
                <span className={`availability-radio availability-${value.toLowerCase()}`} />
                <span><strong>{label}</strong><small>{detail}</small></span>
              </label>
            ))}
          </fieldset>
          {availability !== "FREE" && <>
            <div className="form-field"><label htmlFor="unavailable-until">Available again (optional)</label>
              <input id="unavailable-until" type="datetime-local" value={until} min={localNowValue()} onChange={event => setUntil(event.target.value)} />
            </div>
            <div className="form-field"><label htmlFor="availability-note">Note for the team</label>
              <input id="availability-note" value={note} maxLength="250" onChange={event => setNote(event.target.value)} placeholder="e.g. Annual leave or training" />
            </div>
          </>}
          <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save availability"}</button>
        </form>
      </section>
    </div>
  );
}

function localNowValue() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
