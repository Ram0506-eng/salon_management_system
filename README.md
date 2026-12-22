# Studio Belle — Salon Management

Studio Belle combines a Spring Boot salon-management API with a responsive React website and authenticated studio portal. The public site introduces the salon and its services; the portal supports role-based appointment, stylist, client, availability, and inventory workflows.

## Experience and routes

- Public website: `/`, `/about`, `/services`, `/services/:slug`, `/team`, `/team/:stylistId`, `/gallery`, `/journal`, `/journal/:slug`, `/contact`, `/faq`, and `/book`
- Account access: `/sign-in` and `/register`
- Authenticated portal: `/app/dashboard`, `/app/appointments`, `/app/customers`, `/app/services`, `/app/team`, `/app/inventory`, `/app/availability`, `/app/profile`, and `/app/book` (available pages depend on the account role)
- Public service and stylist directories use salon data; the public stylist response contains only a stylist's name and specialty.
- Listings support URL-backed search/filter state, pagination, and page-size controls. The gallery includes category filtering and a keyboard-operable lightbox.
- Theme preference is saved in the browser. The public site uses Cormorant Garamond and DM Sans, with reduced-motion support.
- Booking requests are completed through the salon API after the client selects an available stylist. The contact form uses the visitor's email application and does not send anything until the visitor chooses to send it.

Gallery and editorial photographs are externally hosted Unsplash images used as visual inspiration, not verified Studio Belle client work. Google Fonts and the images require an internet connection.

## Run locally

Requires JDK 21, Maven, and MySQL. The default database connection is:

- Database: `salon_management` (created automatically when the MySQL user has permission)
- Username: `root`
- Password: empty

Override connection details with `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`. The development administrator is `owner@studiobelle.local` with password `ChangeMe123!`; set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before the first start outside local development. Demo stylist accounts use `StylistDemo123!`; set `STYLIST_DEMO_PASSWORD` before first start to override it.

Start the backend from the project root:

```shell
mvn spring-boot:run
```

In another terminal, start the React development server:

```shell
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies `/api` requests to Spring Boot on port 8080. MySQL must be running before the backend starts. Clients can register; stylist accounts are created by a salon administrator.

## Public salon details

Copy `frontend/.env.example` to `frontend/.env.local` and fill in only verified public business details:

```dotenv
VITE_SALON_ADDRESS=
VITE_SALON_PHONE=
VITE_SALON_CONTACT_EMAIL=
VITE_SALON_HOURS=
```

Without these values, the site displays editable placeholders and does not enable email enquiries or fabricate contact details.
