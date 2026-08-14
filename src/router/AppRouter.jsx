import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Main from "../core/Main.jsx";
import Home from "../shared/components/Home.jsx";
import LoginPage from "../components/LoginPage.jsx";
import RegisterPage from "../components/RegisterPage.jsx";
import GoogleSuccess from "../auth/components/GoogleSuccess.jsx";
import WidgetsPage from "../components/WidgetsPage.jsx";
import WidgetEditorPage from "../components/WidgetEditorPage.jsx";
import AccountPage from "../components/AccountPage.jsx";
import DashboardLayout from "../dashboard/layout/DashboardLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";


import SocialIconsPage from "../components/SocialIconsPage.jsx";
import SocialIconsEditorPage from "../components/SocialIconsEditorPage.jsx";
import BusinessHoursPage from "../components/BusinessHoursPage.jsx";
import BusinessHoursEditorPage from "../components/BusinessHoursEditorPage.jsx";
import BusinessHoursEmbed from "../embed/BusinessHoursEmbed.jsx";
import ClickToCallPage from "../components/ClickToCallPage.jsx";
import ClickToCallEditorPage from "../components/ClickToCallEditorPage.jsx";
import ContactFormPage from "../components/ContactFormPage.jsx";
import ContactFormEditorPage from "../components/ContactFormEditorPage.jsx";
import FormBuilderPage from "../components/FormBuilderPage.jsx";
import FormBuilderEditorPage from "../components/FormBuilderEditorPage.jsx";
import CookieConsentPage from "../components/CookieConsentPage.jsx";
import CookieConsentEditorPage from "../components/CookieConsentEditorPage.jsx";
import CalculatorPage from "../modules/calculator/CalculatorPage.jsx";
import CalculatorEditorPage from "../modules/calculator/CalculatorEditorPage.jsx";

// SEO module
import SitemapPage from "../modules/seo/sitemap/SitemapPage.jsx";

// NOTE: Social module routes (Overview/Posts/Accounts) and the Keyword Tools
// stub route were removed from this router per request. The underlying files
// still exist under src/modules/social/ and shared/components/ComingSoon.jsx
// in case this needs to come back later -- only the nav entries and routes
// pointing at them were removed, nothing was deleted from disk.

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public site (landing page + auth) share the marketing Header/Footer */}
        <Route element={<Main />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/auth/google/success" element={<GoogleSuccess />} />
        </Route>

        {/* Public standalone embed routes (no layout shell) */}
        <Route path="/embed/business-hours/:id" element={<BusinessHoursEmbed />} />

        {/* Dashboard has its own layout (sidebar + topbar) and requires auth */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            {/* Default dashboard route keeps its original behavior */}
            <Route path="/dashboard" element={<Navigate to="/dashboard/widgets/google-reviews" replace />} />
            <Route path="/dashboard/account" element={<AccountPage />} />

            {/* Widgets -- Google Reviews (existing) + Google Maps (new type on the same infra) */}
            <Route path="/dashboard/widgets/google-reviews" element={<WidgetsPage type="google_reviews" />} />
            <Route path="/dashboard/widgets/google-maps" element={<WidgetsPage type="google_maps" />} />
            <Route path="/dashboard/widgets/qr-code" element={<WidgetsPage type="qr_code" />} />
            <Route path="/dashboard/widgets/social-icons" element={<SocialIconsPage />} />
            <Route path="/dashboard/widgets/social-icons/:id/edit" element={<SocialIconsEditorPage />} />
            <Route path="/dashboard/widgets/business-hours" element={<BusinessHoursPage />} />
            <Route path="/dashboard/widgets/business-hours/:id/edit" element={<BusinessHoursEditorPage />} />
            <Route path="/dashboard/widgets/click-to-call" element={<ClickToCallPage />} />
            <Route path="/dashboard/widgets/click-to-call/:id/edit" element={<ClickToCallEditorPage />} />
            <Route path="/dashboard/widgets/contact-form" element={<ContactFormPage />} />
            <Route path="/dashboard/widgets/contact-form/:id/edit" element={<ContactFormEditorPage />} />
            <Route path="/dashboard/widgets/form-builder" element={<FormBuilderPage />} />
            <Route path="/dashboard/widgets/form-builder/:id/edit" element={<FormBuilderEditorPage />} />
            <Route path="/dashboard/widgets/cookie-consent" element={<CookieConsentPage />} />
            <Route path="/dashboard/widgets/cookie-consent/:id/edit" element={<CookieConsentEditorPage />} />
            <Route path="/dashboard/widgets/calculator" element={<CalculatorPage />} />
            <Route path="/dashboard/widgets/calculator/:id/edit" element={<CalculatorEditorPage />} />
            <Route path="/dashboard/widgets/:id/edit" element={<WidgetEditorPage />} />
            

            {/* SEO Tools */}
            <Route path="/dashboard/seo/sitemap" element={<SitemapPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;