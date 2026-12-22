import { useEffect, useState } from "react";
import { api } from "./api.js";

function localDateTimeValue() {
  const next = new Date(Date.now() + 15 * 60 * 1000);
  next.setMinutes(Math.ceil(next.getMinutes() / 15) * 15, 0, 0);
  return new Date(next.getTime() - next.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function SelectField({ name, label, options }) {
  return (
    <div className="form-field">
      <label htmlFor={`field-${name}`}>{label} *</label>
      <select id={`field-${name}`} name={name} defaultValue="" required>
        <option value="">Choose {label.toLowerCase()}</option>
        {options.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
      </select>
    </div>
  );
}

export default function BookingFields({ services, customers, role, customerId, defaultServiceId = "", defaultStartsAt = "" }) {
  const [serviceId, setServiceId] = useState(defaultServiceId);
  const [startsAt, setStartsAt] = useState(() => defaultStartsAt || localDateTimeValue());
  const [stylists, setStylists] = useState([]);
  const [staffId, setStaffId] = useState("");
  const [loadingStylists, setLoadingStylists] = useState(false);
  const [availabilityError, setAvailabilityError] = useState("");

  useEffect(() => {
    if (!serviceId || !startsAt) {
      setStylists([]);
      setAvailabilityError("");
      return undefined;
    }

    let active = true;
    setLoadingStylists(true);
    setAvailabilityError("");
    const dateTime = startsAt.length === 16 ? `${startsAt}:00` : startsAt;
    api(`/api/staff/available?serviceId=${encodeURIComponent(serviceId)}&startsAt=${encodeURIComponent(dateTime)}`)
      .then(result => {
        if (active) {
          setStylists(result);
          setStaffId("");
        }
      })
      .catch(error => { if (active) setAvailabilityError(error.message); })
      .finally(() => { if (active) setLoadingStylists(false); });

    return () => { active = false; };
  }, [serviceId, startsAt]);

  return (
    <div className="form-grid">
      {role === "ADMIN" && <SelectField name="customerId" label="Client" options={customers} />}
      <div className="form-field">
        <label htmlFor="field-serviceId">Service *</label>
        <select id="field-serviceId" name="serviceId" value={serviceId} required onChange={event => setServiceId(event.target.value)}>
          <option value="">Choose a service</option>
          {services.map(service => <option key={service.id} value={service.id}>{service.name} · {service.durationMinutes} min</option>)}
        </select>
      </div>
      <div className="form-field">
        <label htmlFor="field-startsAt">Date & time *</label>
        <input id="field-startsAt" name="startsAt" type="datetime-local" value={startsAt} min={localDateTimeValue()} required
          onChange={event => setStartsAt(event.target.value)} />
      </div>
      <div className="form-field">
        <label htmlFor="field-staffId">Available stylist *</label>
        <select id="field-staffId" name="staffId" value={staffId} required disabled={loadingStylists}
          onChange={event => setStaffId(event.target.value)}>
          <option value="">{loadingStylists ? "Checking availability…" : stylists.length ? "Choose your stylist" : "No stylist available for this time"}</option>
          {stylists.map(stylist => <option key={stylist.id} value={stylist.id}>{stylist.name} · {stylist.specialty}</option>)}
        </select>
        {availabilityError && <small className="field-error">{availabilityError}</small>}
        {!availabilityError && !loadingStylists && serviceId && startsAt && !stylists.length &&
          <small className="field-hint">Try another time or service to find an available stylist.</small>}
      </div>
      <div className="form-field full">
        <label htmlFor="field-notes">Anything your stylist should know?</label>
        <textarea id="field-notes" name="notes" maxLength="500" rows="2" placeholder="Optional notes for your visit" />
      </div>
      {role === "CLIENT" && <input type="hidden" name="customerId" defaultValue={customerId} />}
    </div>
  );
}
