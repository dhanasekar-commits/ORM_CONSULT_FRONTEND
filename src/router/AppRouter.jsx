import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Main from "../core/Main.jsx";
import Home from "../shared/components/Home.jsx";
import LoginPage from "../components/LoginPage.jsx";
import RegisterPage from "../components/RegisterPage.jsx";
import WidgetsPage from "../components/WidgetsPage.jsx";
import WidgetEditorPage from "../components/WidgetEditorPage.jsx";
import AccountPage from "../components/AccountPage.jsx";
import DashboardLayout from "../dashboard/layout/DashboardLayout.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";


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
        </Route>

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
