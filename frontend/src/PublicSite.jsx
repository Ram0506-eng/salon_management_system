import { Route, Routes } from "react-router-dom";
import AboutPage from "./site/AboutPage.jsx";
import BookingPage from "./site/BookingPage.jsx";
import ContactPage from "./site/ContactPage.jsx";
import FaqPage from "./site/FaqPage.jsx";
import GalleryPage from "./site/GalleryPage.jsx";
import { ArticlePage, JournalPage } from "./site/JournalPages.jsx";
import NotFoundPage from "./site/NotFoundPage.jsx";
import ServiceDetailPage from "./site/ServiceDetailPage.jsx";
import ServicesPage from "./site/ServicesPage.jsx";
import SiteLayout from "./site/SiteLayout.jsx";
import { StylistPage, TeamPage } from "./site/TeamPages.jsx";
import MarketingHome from "./MarketingHome.jsx";

export default function PublicSite({ user, theme, onThemeToggle }) {
  return (
    <Routes>
      <Route element={<SiteLayout user={user} theme={theme} onThemeToggle={onThemeToggle} />}>
        <Route index element={<MarketingHome user={user} />} />
        <Route path="about" element={<AboutPage user={user} />} />
        <Route path="services" element={<ServicesPage user={user} />} />
        <Route path="services/:slug" element={<ServiceDetailPage user={user} />} />
        <Route path="team" element={<TeamPage user={user} />} />
        <Route path="team/:stylistId" element={<StylistPage user={user} />} />
        <Route path="gallery" element={<GalleryPage />} />
        <Route path="journal" element={<JournalPage />} />
        <Route path="journal/:slug" element={<ArticlePage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="book" element={<BookingPage user={user} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
