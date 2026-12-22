import { useCallback, useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { api, refreshCsrfToken } from "./api.js";
import AuthScreen from "./AuthScreen.jsx";
import AvailabilityPanel from "./AvailabilityPanel.jsx";
import BookingFields from "./BookingFields.jsx";
import DashboardHero from "./DashboardHero.jsx";
import FilterTabs from "./FilterTabs.jsx";
import PublicSite from "./PublicSite.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import "./marketing.css";
import Pagination, { updateListingParams } from "./site/Pagination.jsx";
import { salonDetails } from "./site/siteData.js";

const pageMeta = {
  dashboard: ["Overview", "A lovely day at the studio", "Here’s what’s happening at your salon today."],
  appointments: ["Appointments", "A little time just for you", "Keep every visit running smoothly, from hello to see you soon."],
  customers: ["Clients", "Your people, beautifully cared for", "Get to know the lovely people who make your studio special."],
  services: ["Services", "The little luxuries you offer", "Manage your menu, timing and pricing in one place."],
  team: ["Our team", "Meet your studio superstars", "A lovely team makes every appointment feel special."],
  inventory: ["Inventory", "Everything in its place", "Keep your favorite products in stock and ready to go."],
  availability: ["My availability", "Your time, your way", "Let clients know when you’re free, busy, or taking leave."],
  profile: ["My profile", "Your Studio Belle account", "Your account details and salon role."],
  book: ["Book an appointment", "Find your perfect appointment", "Choose a service and we’ll show stylists available at that time."]
};

const navigation = {
  ADMIN: [
    ["dashboard", "⌂", "Overview"], ["appointments", "▦", "Appointments"], ["customers", "♡", "Clients"],
    ["services", "✳", "Services"], ["team", "♧", "Our team"], ["inventory", "▤", "Inventory"]
  ],
  STYLIST: [
    ["dashboard", "⌂", "My day"], ["appointments", "▦", "My schedule"],
    ["availability", "◷", "Availability"], ["profile", "♡", "My profile"]
  ],
  CLIENT: [
    ["dashboard", "⌂", "Home"], ["book", "✳", "Book a visit"],
    ["appointments", "▦", "My appointments"], ["profile", "♡", "My profile"]
  ]
};

const emptyData = { customers: [], services: [], staff: [], products: [], appointments: [] };

function money(amount) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(amount || 0);
}

function dateLabel(value, options = { weekday: "short", month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", options).format(new Date(value));
}

function timeLabel(value) {
  return new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

function initials(name) {
  return String(name || "").split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
}

function slugify(value) {
  return String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function StatusPill({ status, children }) {
  const label = children || status.replace("_", " ").toLowerCase().replace(/^\w/, letter => letter.toUpperCase());
  return <span className={`status-pill status-${status.toLowerCase()}`}>{label}</span>;
}

function StatCard({ label, value, foot, icon, tone = "" }) {
  return (
    <article className="stat-card">
      <div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div>
      <strong className="stat-value">{value}</strong><div className="stat-foot">{foot}</div>
    </article>
  );
}

function PersonCell({ name, detail, index = 0 }) {
  return (
    <div className="person-cell">
      <span className={`mini-avatar tone-${index % 4}`}>{initials(name)}</span>
      <span><strong>{name}</strong>{detail && <small>{detail}</small>}</span>
    </div>
  );
}

function AppointmentTable({ appointments, onAction, showActions = false }) {
  const columns = showActions ? 7 : 6;
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>
          <th>Time</th><th>Client</th><th>Service</th><th>Stylist</th><th>Status</th><th>Amount</th>
          {showActions && <th aria-label="Actions" />}
        </tr></thead>
        <tbody>
          {appointments.length ? appointments.map((item, index) => (
            <tr key={item.id}>
              <td>{timeLabel(item.startsAt)}</td>
              <td><PersonCell name={item.customerName} detail={item.customerPhone} index={index} /></td>
              <td>{item.serviceName}</td><td>{item.staffName}</td>
              <td><StatusPill status={item.status} /></td><td>{money(item.price)}</td>
              {showActions && <td>{["BOOKED", "CHECKED_IN"].includes(item.status) &&
                <button className="row-action" title="Update appointment" onClick={() => onAction(item)}>···</button>}</td>}
            </tr>
          )) : <tr><td colSpan={columns}><div className="empty-state"><strong>A little breathing room</strong>No appointments to show just yet.</div></td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function Field({ name, label, type = "text", required = false, maxLength, min, minLength, step }) {
  return (
    <div className="form-field">
      <label htmlFor={`field-${name}`}>{label}{required ? " *" : ""}</label>
      <input id={`field-${name}`} name={name} type={type} required={required}
        maxLength={maxLength} min={min} minLength={minLength} step={step} />
    </div>
  );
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

function App() {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAppRoute = location.pathname.startsWith("/app");
  const isAuthRoute = location.pathname === "/sign-in" || location.pathname === "/register";
  const [theme, setTheme] = useState(() => {
    const savedTheme = window.localStorage.getItem("salon-theme");
    const initialTheme = savedTheme === "light" || savedTheme === "dark"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = initialTheme;
    return initialTheme;
  });
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [page, setPage] = useState(() => {
    const requestedPage = window.location.pathname.split("/")[2];
    return pageMeta[requestedPage] ? requestedPage : "dashboard";
  });
  const [data, setData] = useState(emptyData);
  const [dashboard, setDashboard] = useState(null);
  const appointmentDate = searchParams.get("date") || localDateString(new Date());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [modalType, setModalType] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const [actionAppointment, setActionAppointment] = useState(null);
  const [search, setSearch] = useState("");
  const appointmentStatus = searchParams.get("status") || "ALL";
  const appointmentSearch = searchParams.get("q") || "";
  const teamAvailability = searchParams.get("availability") || "ALL";
  const lowStockOnly = searchParams.get("stock") === "low";
  const [passwordSaving, setPasswordSaving] = useState(false);
  const formRef = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem("salon-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (!user || !isAppRoute) return;
    const requestedPage = location.pathname.split("/")[2] || "dashboard";
    if (pageMeta[requestedPage] && navigation[user.role]?.some(([id]) => id === requestedPage)) {
      setPage(requestedPage);
    } else {
      routerNavigate("/app/dashboard", { replace: true });
    }
  }, [isAppRoute, location.pathname, routerNavigate, user]);

  const notify = useCallback((message, isError = false) => {
    window.clearTimeout(toastTimer.current);
    setToast({ message, isError });
    toastTimer.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await refreshCsrfToken();
        const profile = await api("/api/auth/me");
        if (active) setUser(profile);
      } catch (error) {
        if (active && error.status !== 401) setAuthError(error.message);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const loadData = useCallback(async () => {
    if (!user || !isAppRoute) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError("");
    try {
      const services = await api("/api/services");
      const nextData = { ...emptyData, services };
      if (user.role === "ADMIN") {
        const [customers, staff, products] = await Promise.all([
          api("/api/customers"), api("/api/staff"), api("/api/products")
        ]);
        nextData.customers = customers;
        nextData.staff = staff;
        nextData.products = products;
      }
      if (page === "dashboard") {
        const [summary, appointments] = await Promise.all([
          api("/api/dashboard"), api(`/api/appointments?date=${encodeURIComponent(localDateString(new Date()))}`)
        ]);
        setDashboard(summary);
        nextData.appointments = appointments;
      } else if (page === "appointments") {
        nextData.appointments = await api(`/api/appointments?date=${encodeURIComponent(appointmentDate)}`);
      }
      setData(nextData);
    } catch (error) {
      if (error.status === 401) {
        setUser(null);
        setAuthError("Your session has ended. Please sign in again.");
        routerNavigate("/sign-in", { replace: true });
      } else {
        setLoadError(error.message);
        notify(error.message, true);
      }
    } finally {
      setLoading(false);
    }
  }, [appointmentDate, isAppRoute, notify, page, routerNavigate, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!modalType) return undefined;
    const closeOnEscape = event => {
      if (event.key === "Escape") setModalType("");
    };
    document.addEventListener("keydown", closeOnEscape);
    window.setTimeout(() => formRef.current?.querySelector("input, select")?.focus(), 0);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [modalType]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  useEffect(() => {
    const focusSearch = event => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.querySelector("#global-search")?.focus();
      }
    };
    document.addEventListener("keydown", focusSearch);
    return () => document.removeEventListener("keydown", focusSearch);
  }, []);

  function onAuthenticated(profile, destination = "/app/dashboard") {
    setAuthError("");
    const safeDestination = destination.startsWith("/app/") ? destination : "/app/dashboard";
    const destinationPage = new URL(safeDestination, window.location.origin).pathname.split("/")[2] || "dashboard";
    setPage(pageMeta[destinationPage] ? destinationPage : "dashboard");
    setUser(profile);
    routerNavigate(safeDestination, { replace: true });
  }

  function navigate(nextPage) {
    if (pageMeta[nextPage] && navigation[user.role].some(([id]) => id === nextPage)) {
      setActionAppointment(null);
      setPage(nextPage);
      routerNavigate(`/app/${nextPage}`);
    }
  }

  async function logout() {
    try {
      await api("/api/auth/logout", { method: "POST" });
      await refreshCsrfToken();
      setUser(null);
      setData(emptyData);
      setDashboard(null);
      setAuthError("");
      setPage("dashboard");
      routerNavigate("/", { replace: true });
    } catch (error) {
      notify(error.message, true);
    }
  }

  async function changePassword(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    if (values.newPassword !== values.confirmPassword) {
      notify("The new passwords don’t match.", true);
      return;
    }
    setPasswordSaving(true);
    try {
      await api("/api/auth/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword: values.currentPassword, newPassword: values.newPassword })
      });
      form.reset();
      notify("Your password has been changed.");
    } catch (error) {
      notify(error.message, true);
    } finally {
      setPasswordSaving(false);
    }
  }

  function openCreateForm() {
    if (user.role === "STYLIST") {
      navigate("availability");
      return;
    }
    if (user.role === "CLIENT") {
      if (!data.services.length) {
        notify("There are no services available to book yet.", true);
        return;
      }
      setModalType("appointment");
      return;
    }
    const type = ({ dashboard: "appointment", appointments: "appointment", customers: "customer",
      services: "service", team: "team", inventory: "product" })[page];
    if (type === "appointment" && (!data.customers.length || !data.services.length || !data.staff.length)) {
      notify("Add a client, service and stylist before booking.", true);
      return;
    }
    setModalType(type);
  }

  async function submitForm(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    setSaving(true);
    const values = Object.fromEntries(new FormData(event.currentTarget).entries());
    if (modalType === "appointment") {
      values.customerId = user.role === "CLIENT" ? user.customerId : Number(values.customerId);
      values.staffId = Number(values.staffId);
      values.serviceId = Number(values.serviceId);
    } else if (modalType === "service") {
      values.price = Number(values.price);
      values.durationMinutes = Number(values.durationMinutes);
    } else if (modalType === "product") {
      values.quantity = Number(values.quantity);
      values.lowStockAt = Number(values.lowStockAt);
      values.unitPrice = Number(values.unitPrice);
    }
    const endpoint = {
      appointment: "/api/appointments", customer: "/api/customers", service: "/api/services",
      team: "/api/admin/stylists", product: "/api/products"
    }[modalType];
    try {
      await api(endpoint, { method: "POST", body: JSON.stringify(values) });
      setModalType("");
      notify(modalType === "appointment" ? "Appointment booked beautifully." : "Saved — looking lovely.");
      await loadData();
    } catch (error) {
      notify(error.message, true);
    } finally {
      setSaving(false);
    }
  }

  async function updateAppointmentStatus(appointment, status, label) {
    try {
      await api(`/api/appointments/${appointment.id}/status`, {
        method: "PATCH", body: JSON.stringify({ status })
      });
      setActionAppointment(null);
      notify(status === "CANCELLED" ? "Appointment cancelled." : `${label} — all set.`);
      await loadData();
    } catch (error) {
      notify(error.message, true);
    }
  }

  async function adjustStock(productId, amount) {
    try {
      await api(`/api/products/${productId}/stock`, {
        method: "PATCH", body: JSON.stringify({ amount })
      });
      notify("Stock count updated");
      await loadData();
    } catch (error) {
      notify(error.message, true);
    }
  }

  async function searchStudio(event) {
    if (event.key === "Escape") setSearch("");
    if (event.key !== "Enter") return;
    const query = search.trim().toLowerCase();
    if (!query) return;
    const lists = [
      [data.customers, "name", "customers", "client book"],
      [data.services, "name", "services", "service menu"],
      [data.staff, "name", "team", "team"],
      [data.products, "name", "inventory", "inventory"]
    ];
    for (const [items, key, destination, label] of lists) {
      const match = items.find(item => item[key].toLowerCase().includes(query));
      if (match) {
        navigate(destination);
        notify(`Found ${match.name} in your ${label}`);
        return;
      }
    }
    try {
      const appointments = await api("/api/appointments");
      const match = appointments.find(item =>
        item.customerName.toLowerCase().includes(query) || item.serviceName.toLowerCase().includes(query));
      if (match) {
        const date = localDateString(new Date(match.startsAt));
        updateListingParams(searchParams, setSearchParams, { date });
        setPage("appointments");
        routerNavigate(`/app/appointments?date=${encodeURIComponent(date)}`);
        notify(`Found an appointment for ${match.customerName}`);
      } else {
        notify("No matching salon records were found.");
      }
    } catch (error) {
      notify(error.message, true);
    }
  }

  function renderDashboard() {
    if (!dashboard) return null;
    const schedule = dashboard.todaySchedule || [];
    const upcoming = schedule.filter(item => item.status !== "CANCELLED" && new Date(item.startsAt) >= new Date()).slice(0, 4);
    if (user.role !== "ADMIN") {
      return (
        <>
          <div className="stats-grid">
            <StatCard label="Appointments today" value={dashboard.appointmentsToday} foot="Your personal schedule" icon="▦" />
            <StatCard label={user.role === "STYLIST" ? "Clients today" : "Your account"} value={user.role === "STYLIST" ? dashboard.activeCustomers : "All set"} foot={user.role === "STYLIST" ? "People you’ll see today" : "Ready for your next visit"} icon="♡" tone="gold" />
            <StatCard label="Your status" value={user.role === "STYLIST" ? (user.availability || "FREE").replace("_", " ") : "CLIENT"} foot={user.role === "STYLIST" ? "Shown to clients when booking" : "Book when it suits you"} icon="◷" tone="green" />
            <StatCard label={user.role === "STYLIST" ? "Today's earnings" : "Studio Belle"} value={user.role === "STYLIST" ? money(dashboard.revenueToday) : "Just for you"} foot={user.role === "STYLIST" ? "From your completed visits" : "Your salon, your appointments"} icon="✳" tone="gold" />
          </div>
          <section className="panel">
            <div className="panel-header"><div className="panel-heading"><h2>{user.role === "STYLIST" ? "Your appointments today" : "Your appointments today"}</h2><p>{user.role === "STYLIST" ? "Your personal salon schedule" : "Your upcoming time at the studio"}</p></div>
              {user.role === "CLIENT" && <button className="text-button" onClick={() => navigate("book")}>Book a visit →</button>}</div>
            <AppointmentTable appointments={schedule} showActions={user.role === "STYLIST"} onAction={setActionAppointment} />
          </section>
          {user.role === "STYLIST" && (
            <section className="panel profile-banner">
              <span className={`availability-radio availability-${(user.availability || "FREE").toLowerCase()}`} />
              <div><strong>You’re marked {(user.availability || "FREE").replace("_", " ").toLowerCase()}</strong><small>Update your availability whenever your plans change.</small></div>
              <button className="button button-quiet button-small" onClick={() => navigate("availability")}>Update status</button>
            </section>
          )}
        </>
      );
    }

    return (
      <>
        <div className="stats-grid">
          <StatCard label="Appointments today" value={dashboard.appointmentsToday} foot={<><span className="positive">●</span> Your studio at a glance</>} icon="▦" />
          <StatCard label="Client relationships" value={dashboard.activeCustomers} foot="Clients currently in your studio" icon="♡" tone="gold" />
          <StatCard label="Team on the floor" value={dashboard.activeStaff} foot="Your studio superstars" icon="♧" tone="green" />
          <StatCard label="Today's earnings" value={money(dashboard.revenueToday)} foot="From completed appointments" icon="$" tone="gold" />
        </div>
        <div className="dashboard-grid">
          <section className="panel">
            <div className="panel-header"><div className="panel-heading"><h2>Today’s appointments</h2><p>Your studio schedule, at a glance</p></div><button className="text-button" onClick={() => navigate("appointments")}>View schedule →</button></div>
            <AppointmentTable appointments={schedule} showActions onAction={setActionAppointment} />
          </section>
          <section className="panel">
            <div className="panel-header"><div className="panel-heading"><h2>Coming up</h2><p>Your next lovely moments</p></div><span className="stat-icon">✳</span></div>
            <div className="schedule-list">{upcoming.length ? upcoming.map(item => (
              <div className="schedule-item" key={item.id}>
                <div className="schedule-time">{timeLabel(item.startsAt)}</div><div className="schedule-rail"><span className="schedule-dot" /></div>
                <div className="schedule-content"><strong>{item.customerName} · {item.serviceName}</strong><small>with {item.staffName} · {item.durationMinutes} min</small></div>
              </div>
            )) : <div className="empty-state"><strong>Nothing on the horizon</strong>Your next appointment will appear here.</div>}</div>
            <div className="panel-header"><div className="panel-heading"><h2>Stock watch</h2><p>{dashboard.lowStockItems} item{dashboard.lowStockItems === 1 ? "" : "s"} need a little love</p></div><button className="text-button" onClick={() => navigate("inventory")}>View stock →</button></div>
            <div className="stock-watch-list">
              {data.products.filter(product => product.lowStock).slice(0, 3).map(product => (
                <div className="stock-watch-row" key={product.id}>
                  <span className="stock-watch-icon">▤</span>
                  <span className="stock-watch-copy"><strong>{product.name}</strong><small>{product.quantity} left · restock at {product.lowStockAt}</small></span>
                  <button type="button" className="stock-restock" onClick={() => adjustStock(product.id, 1)} aria-label={`Add one ${product.name}`}>＋</button>
                </div>
              ))}
              {!data.products.some(product => product.lowStock) && <p className="stock-all-good">All products are comfortably stocked.</p>}
            </div>
          </section>
        </div>
        <section className="panel team-pulse">
          <div className="panel-header">
            <div className="panel-heading"><h2>Team at a glance</h2><p>{data.staff.filter(member => member.availability === "FREE").length} stylists available for bookings</p></div>
            <button className="text-button" onClick={() => navigate("team")}>Meet the team →</button>
          </div>
          <div className="team-pulse-grid">
            {data.staff.slice(0, 4).map((member, index) => (
              <button className="team-pulse-card" type="button" key={member.id} onClick={() => navigate("team")}>
                <span className={`mini-avatar tone-${index % 4}`}>{initials(member.name)}</span>
                <span className="team-pulse-copy"><strong>{member.name}</strong><small>{member.specialty}</small></span>
                <StatusPill status={member.availability || "FREE"} />
              </button>
            ))}
            {!data.staff.length && <div className="empty-state"><strong>Your team will shine here</strong>Add a stylist account to get started.</div>}
          </div>
        </section>
      </>
    );
  }

  function renderAppointments() {
    const statuses = ["BOOKED", "CHECKED_IN", "COMPLETED", "CANCELLED"];
    const query = appointmentSearch.trim().toLowerCase();
    const filteredAppointments = data.appointments.filter(appointment =>
      (appointmentStatus === "ALL" || appointment.status === appointmentStatus)
      && (!query || [appointment.customerName, appointment.serviceName, appointment.staffName]
        .some(value => String(value || "").toLowerCase().includes(query))));
    const filterOptions = [
      { value: "ALL", label: "All visits", count: data.appointments.length },
      ...statuses.map(status => ({
        value: status,
        label: status.replace("_", " ").toLowerCase().replace(/^\w/, letter => letter.toUpperCase()),
        count: data.appointments.filter(appointment => appointment.status === status).length
      }))
    ];
    return (
      <>
        <div className="appointment-tools">
          <FilterTabs label="Filter appointments by status" options={filterOptions}
            value={appointmentStatus} onChange={value => updateListingParams(searchParams, setSearchParams, { status: value === "ALL" ? "" : value })} />
          <div className="appointment-search-controls">
            <label className="inline-search"><span aria-hidden="true">⌕</span>
              <input type="search" value={appointmentSearch} placeholder="Search visits"
                aria-label="Search appointments by client, service, or stylist"
                onChange={event => updateListingParams(searchParams, setSearchParams, { q: event.target.value })} />
            </label>
            <label className="date-filter"><span>DATE</span>
              <input className="filter-control" type="date" value={appointmentDate} aria-label="Filter appointments by day"
                onChange={event => {
                  updateListingParams(searchParams, setSearchParams, { date: event.target.value });
                }} />
            </label>
          </div>
        </div>
        <div id="listing-results">
          <Pagination items={filteredAppointments} label="appointments" pageParam="page">
            {pageItems => <section className="panel">
              <AppointmentTable appointments={pageItems} showActions onAction={setActionAppointment} />
            </section>}
          </Pagination>
        </div>
      </>
    );
  }

  function renderCustomers() {
    return (
      <>
        <div className="page-toolbar"><p className="page-subtitle">{data.customers.length} clients in your book</p></div>
        <div id="listing-results">
          <Pagination items={data.customers} label="clients">
            {pageItems => <section className="panel"><div className="table-wrap"><table>
              <thead><tr><th>Client</th><th>Phone</th><th>Email</th><th>Notes</th></tr></thead>
              <tbody>{pageItems.length ? pageItems.map((client, index) => (
                <tr key={client.id}><td><PersonCell name={client.name} detail={`Client since ${dateLabel(client.createdAt, { month: "short", year: "numeric" })}`} index={index} /></td>
                  <td>{client.phone}</td><td>{client.email || "—"}</td><td>{client.notes || "—"}</td></tr>
              )) : <tr><td colSpan="4"><div className="empty-state"><strong>Your client book starts here</strong>Add your first client to get started.</div></td></tr>}</tbody>
            </table></div></section>}
          </Pagination>
        </div>
      </>
    );
  }

  function renderServices() {
    return (
      <>
        <div className="page-toolbar"><p className="page-subtitle">{data.services.length} signature services</p></div>
        <div id="listing-results">
          <Pagination items={data.services} label="services">
            {pageItems => <div className="directory-grid">{pageItems.length ? pageItems.map((service, index) => (
              <article className="directory-card" key={service.id}>
                <div className="directory-card-top"><span className={`stat-icon ${index % 2 ? "gold" : ""}`}>✳</span><StatusPill status="COMPLETED">{service.category}</StatusPill></div>
                <h3>{service.name}</h3><p>{service.description || "A little time to feel your best."}</p>
                <div className="directory-meta"><span>{service.durationMinutes} minutes</span><strong>{money(service.price)}</strong></div>
              </article>
            )) : <div className="panel empty-state"><strong>Your menu is ready to grow</strong>Add your first service.</div>}</div>}
          </Pagination>
        </div>
      </>
    );
  }

  function renderTeam() {
    const teamFilters = [
      { value: "ALL", label: "Everyone", count: data.staff.length },
      { value: "FREE", label: "Available", count: data.staff.filter(member => member.availability === "FREE").length },
      { value: "BUSY", label: "Busy", count: data.staff.filter(member => member.availability === "BUSY").length },
      { value: "ON_LEAVE", label: "On leave", count: data.staff.filter(member => member.availability === "ON_LEAVE").length }
    ];
    const visibleStaff = data.staff.filter(member =>
      teamAvailability === "ALL" || (member.availability || "FREE") === teamAvailability);
    return (
      <>
        <div className="page-toolbar team-toolbar">
          <p className="page-subtitle">{visibleStaff.length} of {data.staff.length} stylists</p>
          <FilterTabs label="Filter stylists by availability" options={teamFilters}
            value={teamAvailability} onChange={value => updateListingParams(searchParams, setSearchParams, { availability: value === "ALL" ? "" : value })} />
        </div>
        <div id="listing-results">
          <Pagination items={visibleStaff} label="stylists">
            {pageItems => <div className="directory-grid">{pageItems.length ? pageItems.map((member, index) => (
              <article className="directory-card" key={member.id}>
                <div className="directory-card-top"><span className={`mini-avatar tone-${index % 4} team-avatar`}>{initials(member.name)}</span><StatusPill status={member.availability || "FREE"} /></div>
                <h3>{member.name}</h3><p>{member.specialty}</p>
                <div className="directory-meta"><span>{member.email || "Studio team"}</span><strong>✳</strong></div>
                {member.availabilityNote && <p className="availability-note">{member.availabilityNote}</p>}
              </article>
            )) : <div className="panel empty-state"><strong>{data.staff.length ? "No stylists in this view" : "Introduce your team"}</strong>{data.staff.length ? "Try another availability filter." : "Add a stylist account to get started."}</div>}</div>}
          </Pagination>
        </div>
      </>
    );
  }

  function renderInventory() {
    const lowStock = data.products.filter(product => product.lowStock).length;
    const visibleProducts = data.products.filter(product => !lowStockOnly || product.lowStock);
    return (
      <>
        <div className="page-toolbar inventory-toolbar">
          <p className="page-subtitle">{data.products.length} products · {lowStock} need attention</p>
          <FilterTabs label="Filter inventory" options={[
            { value: "ALL", label: "All products", count: data.products.length },
            { value: "LOW", label: "Needs restock", count: lowStock }
          ]} value={lowStockOnly ? "LOW" : "ALL"}
            onChange={value => updateListingParams(searchParams, setSearchParams, { stock: value === "LOW" ? "low" : "" })} />
        </div>
        <div id="listing-results">
          <Pagination items={visibleProducts} label="products">
            {pageItems => <section className="panel"><div className="table-wrap"><table>
              <thead><tr><th>Product</th><th>Stock status</th><th>Quantity</th><th>Unit price</th><th>Restock at</th></tr></thead>
              <tbody>{pageItems.length ? pageItems.map(product => (
                <tr key={product.id}>
                  <td><div className="product-name"><span className="product-icon">▤</span><span><strong>{product.name}</strong><small>{product.category}</small></span></div></td>
                  <td className={product.lowStock ? "stock-low" : "stock-good"}>{product.lowStock ? "Low stock" : "In stock"}</td>
                  <td><span className="stock-actions">
                    <button disabled={product.quantity === 0} onClick={() => adjustStock(product.id, -1)} aria-label={`Remove one ${product.name}`}>−</button>
                    <strong>{product.quantity}</strong><button onClick={() => adjustStock(product.id, 1)} aria-label={`Add one ${product.name}`}>+</button>
                  </span></td>
                  <td>{money(product.unitPrice)}</td><td>{product.lowStockAt} units</td>
                </tr>
              )) : <tr><td colSpan="5"><div className="empty-state"><strong>{data.products.length ? "Everything is in good supply" : "Your shelves are waiting"}</strong>{data.products.length ? "No items need restocking right now." : "Add a product to keep an eye on stock."}</div></td></tr>}</tbody>
            </table></div></section>}
          </Pagination>
        </div>
      </>
    );
  }

  function renderProfile() {
    return (
      <div className="profile-settings">
        <section className="panel account-panel">
          <div className="account-avatar">{initials(user.name)}</div>
          <p className="eyebrow">YOUR ACCOUNT</p><h2>{user.name}</h2><p>{user.email}</p>
          <StatusPill status={user.role}>{user.role === "ADMIN" ? "Salon administrator" : user.role === "STYLIST" ? "Stylist account" : "Client account"}</StatusPill>
          {user.role === "STYLIST" && <div className="profile-availability"><span>Booking status</span><StatusPill status={user.availability || "FREE"} /></div>}
          <button className="button button-quiet" onClick={logout}>Sign out</button>
        </section>
        <section className="panel password-panel">
          <div className="panel-header"><div className="panel-heading"><h2>Change your password</h2><p>Choose a password with at least 10 characters.</p></div></div>
          <form className="password-form" onSubmit={changePassword}>
            <label>Current password<input name="currentPassword" type="password" autoComplete="current-password" maxLength="72" required /></label>
            <label>New password<input name="newPassword" type="password" autoComplete="new-password" minLength="10" maxLength="72" required /></label>
            <label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength="10" maxLength="72" required /></label>
            <button className="button button-primary" type="submit" disabled={passwordSaving}>{passwordSaving ? "Updating…" : "Update password"}</button>
          </form>
        </section>
      </div>
    );
  }

  function renderBookPage() {
    return (
      <section className="book-welcome panel">
        <span className="book-icon">✳</span><p className="eyebrow">A MOMENT FOR YOU</p>
        <h2>Ready for a little reset?</h2>
        <p>Pick a service and a time. We’ll show you only the stylists who are free for your visit.</p>
        <button className="button button-primary" onClick={openCreateForm}><span className="button-plus">＋</span>Find a time</button>
      </section>
    );
  }

  function renderModalFields() {
    if (modalType === "appointment") {
      const requestedService = new URLSearchParams(location.search).get("service");
      const requestedStartsAt = new URLSearchParams(location.search).get("startsAt") || "";
      const defaultServiceId = data.services.find(service => slugify(service.name) === requestedService)?.id || "";
      return <BookingFields services={data.services} customers={data.customers} role={user.role}
        customerId={user.customerId} defaultServiceId={defaultServiceId} defaultStartsAt={requestedStartsAt} />;
    }
    if (modalType === "customer") return <div className="form-grid">
      <Field name="name" label="Full name" required maxLength={100} />
      <Field name="phone" label="Phone number" type="tel" required maxLength={30} />
      <Field name="email" label="Email address" type="email" maxLength={150} />
      <Field name="notes" label="A note to remember" maxLength={500} />
    </div>;
    if (modalType === "service") return <div className="form-grid">
      <Field name="name" label="Service name" required maxLength={100} />
      <Field name="category" label="Category" required maxLength={60} />
      <Field name="price" label="Price ($)" type="number" required min="0" step="0.01" />
      <Field name="durationMinutes" label="Duration (minutes)" type="number" required min="5" step="5" />
      <Field name="description" label="Description" maxLength={500} />
    </div>;
    if (modalType === "team") return <div className="form-grid">
      <Field name="name" label="Full name" required maxLength={100} />
      <Field name="specialty" label="Specialty" required maxLength={80} />
      <Field name="email" label="Stylist sign-in email" type="email" required maxLength={180} />
      <Field name="password" label="Temporary password" type="password" required minLength={10} maxLength={72} />
      <p className="form-hint full">Share this password securely with the stylist. They can sign in and update their availability.</p>
    </div>;
    return <div className="form-grid">
      <Field name="name" label="Product name" required maxLength={120} />
      <Field name="category" label="Category" required maxLength={60} />
      <Field name="quantity" label="Quantity on hand" type="number" required min="0" step="1" />
      <Field name="lowStockAt" label="Low-stock reminder" type="number" required min="0" step="1" />
      <Field name="unitPrice" label="Unit price ($)" type="number" required min="0" step="0.01" />
    </div>;
  }

  if (authLoading) return <div className="auth-loading">Opening the studio…</div>;
  if (user && isAuthRoute) return <Navigate to="/app/dashboard" replace />;
  if (!isAppRoute) {
    if (isAuthRoute) return <AuthScreen onAuthenticated={onAuthenticated} initialError={authError}
      theme={theme} onThemeToggle={() => setTheme(current => current === "light" ? "dark" : "light")} />;
    return <PublicSite user={user} theme={theme}
      onThemeToggle={() => setTheme(current => current === "light" ? "dark" : "light")} />;
  }
  if (!user) return <AuthScreen onAuthenticated={onAuthenticated} initialError={authError} forceLogin
    theme={theme} onThemeToggle={() => setTheme(current => current === "light" ? "dark" : "light")} />;

  const [breadcrumb, pageTitle, subtitle] = pageMeta[page] || pageMeta.dashboard;
  const navItems = navigation[user.role] || navigation.CLIENT;
  const primaryLabel = user.role === "CLIENT" ? "Book an appointment"
    : user.role === "STYLIST" ? "Set availability"
      : `Add ${({ dashboard: "appointment", appointments: "appointment", customers: "client",
        services: "service", team: "stylist", inventory: "product" })[page] || "appointment"}`;
  const modalContent = {
    appointment: ["Book a little self-care", "Create appointment", "Choose a service and a stylist who’s available."],
    customer: ["Welcome a new client", "Add client", "Every lovely visit starts with a name."],
    service: ["Add a signature service", "Add service", "Give your clients one more reason to treat themselves."],
    team: ["Add a stylist account", "Create stylist account", "Set up their salon profile and sign-in details."],
    product: ["Add a product", "Add product", "Keep your shelves and stock list in sync."]
  }[modalType];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={event => { event.preventDefault(); navigate("dashboard"); }} aria-label="Studio Belle home">
          <span className="brand-mark">s</span><span className="brand-copy"><strong>studio belle</strong><small>salon management</small></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map(([id, icon, label]) => (
            <button key={id} className={`nav-link ${page === id ? "active" : ""}`}
              aria-current={page === id ? "page" : undefined} onClick={() => navigate(id)}>
              <span className="nav-symbol">{icon}</span>{label}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="open-card"><span className="open-indicator" /><div>
            <strong>{salonDetails.hours ? "Studio hours" : "Studio workspace"}</strong>
            <small>{salonDetails.hours || "Opening hours not configured"}</small>
          </div></div>
          <button className="profile profile-button" onClick={() => navigate("profile")}>
            <div className="avatar avatar-plum">{initials(user.name)}</div><div className="profile-copy"><strong>{user.name}</strong><small>{user.role.toLowerCase()}</small></div><span className="profile-dots">···</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Studio Belle</span><span className="crumb-slash">/</span><strong>{breadcrumb}</strong></div>
          <div className="topbar-actions">
            {user.role === "ADMIN" && <label className="search-box"><span aria-hidden="true">⌕</span>
              <input id="global-search" type="search" placeholder="Search clients, services..." value={search}
                onChange={event => setSearch(event.target.value)} onKeyDown={searchStudio} /><kbd>⌘ K</kbd>
            </label>}
            <ThemeToggle theme={theme} onToggle={() => setTheme(current => current === "light" ? "dark" : "light")} />
            <div className="avatar avatar-plum top-avatar" title={user.name}>{initials(user.name)}</div>
          </div>
        </header>

        <section className="page-wrap">
          {page === "dashboard" ? (
            <DashboardHero role={user.role} name={user.name} appointmentsToday={dashboard?.appointmentsToday || 0}
              availableStylists={data.staff.filter(member => member.availability === "FREE").length}
              onPrimary={() => user.role === "STYLIST" ? navigate("availability") : openCreateForm()}
              onSecondary={() => navigate(user.role === "ADMIN" ? "team" : "appointments")} />
          ) : (
            <div className="welcome-row">
              <div>
                <p className="eyebrow">{new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date()).toUpperCase()}</p>
                <h1>{pageTitle} <span className="title-sparkle">✳</span></h1>
                <p className="page-subtitle">{subtitle}</p>
              </div>
              {page !== "profile" && page !== "book" && user.role !== "STYLIST" &&
                <button className="button button-primary" onClick={openCreateForm}><span className="button-plus">＋</span>{primaryLabel}</button>}
            </div>
          )}

          {loading ? <div className="loading">Getting the studio ready…</div>
            : loadError ? <div className="panel empty-state"><strong>We couldn’t load the studio data</strong>{loadError}<br /><br /><button className="button button-quiet button-small" onClick={loadData}>Try again</button></div>
              : page === "dashboard" ? renderDashboard()
                : page === "appointments" ? renderAppointments()
                  : page === "customers" ? renderCustomers()
                    : page === "services" ? renderServices()
                      : page === "team" ? renderTeam()
                        : page === "inventory" ? renderInventory()
                          : page === "availability" ? <AvailabilityPanel profile={user} onProfileChange={setUser} notify={notify} />
                            : page === "profile" ? renderProfile()
                              : renderBookPage()}
        </section>
      </main>

      {modalType && modalContent && (
        <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setModalType(""); }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="modal-close" type="button" onClick={() => setModalType("")} aria-label="Close dialog">×</button>
            <p className="eyebrow">STUDIO BELLE</p><h2 id="modal-title">{modalContent[0]}</h2><p className="modal-description">{modalContent[2]}</p>
            <form ref={formRef} onSubmit={submitForm}>
              {renderModalFields()}
              <div className="modal-actions"><button className="button button-quiet" type="button" onClick={() => setModalType("")}>Cancel</button>
                <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : modalContent[1]}</button></div>
            </form>
          </section>
        </div>
      )}

      {actionAppointment && (
        <div className="modal-backdrop action-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setActionAppointment(null); }}>
          <section className="modal action-modal" role="dialog" aria-modal="true" aria-label="Appointment actions">
            <button className="modal-close" onClick={() => setActionAppointment(null)} aria-label="Close actions">×</button>
            <p className="eyebrow">APPOINTMENT</p><h2>{actionAppointment.customerName}</h2>
            <p className="modal-description">{actionAppointment.serviceName} with {actionAppointment.staffName} · {timeLabel(actionAppointment.startsAt)}</p>
            <div className="action-list">
              {user.role === "CLIENT"
                ? <button className="button button-quiet" onClick={() => updateAppointmentStatus(actionAppointment, "CANCELLED", "Cancelled")}>Cancel booking</button>
                : actionAppointment.status === "BOOKED"
                ? <button className="button button-primary" onClick={() => updateAppointmentStatus(actionAppointment, "CHECKED_IN", "Checked in")}>Check in</button>
                : <button className="button button-primary" onClick={() => updateAppointmentStatus(actionAppointment, "COMPLETED", "Visit completed")}>Complete visit</button>}
              {user.role !== "CLIENT" && <button className="button button-quiet" onClick={() => updateAppointmentStatus(actionAppointment, "CANCELLED", "Cancelled")}>Cancel booking</button>}
            </div>
          </section>
        </div>
      )}

      {toast && <div className="toast-region" aria-live="polite"><div className={`toast ${toast.isError ? "error" : ""}`}>{toast.message}</div></div>}
    </div>
  );
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default App;
