import apiClient from "./axiosClient";

/**
 * Google Business Profile integration -- separate from the old Places API
 * flow in widgets.js (search/connect-source). This is the OAuth-based
 * connection that lets a widget pull its full review history from
 * google_business_reviews instead of the Places API's 5-review cap.
 */
export const googleBusinessApi = {
  // GET /api/auth/google/login -- returns { auth_url }. Caller redirects
  // window.location.href to it; Google eventually redirects back to
  // /dashboard/account?connected=google_business (handled server-side).
  login: () => apiClient.get("/api/auth/google/login").then((r) => r.data),

  // POST /api/google/business/sync -- pulls accounts -> locations -> reviews
  // from Google and upserts them into the DB. Optionally scope with
  // { account_id, location_id }; omit both to sync everything.
  sync: (payload = {}) =>
    apiClient.post("/api/google/business/sync", payload).then((r) => r.data),

  getAccounts: () =>
    apiClient.get("/api/google/business/accounts").then((r) => r.data),

  // account_id is the LOCAL db id (from getAccounts()), not Google's.
  getLocations: (accountId) =>
    apiClient
      .get("/api/google/business/locations", {
        params: accountId ? { account_id: accountId } : {},
      })
      .then((r) => r.data),

  getLocationDetails: (locationId) =>
    apiClient
      .get("/api/google/business/details", { params: { location_id: locationId } })
      .then((r) => r.data),

  getReviews: (locationId) =>
    apiClient
      .get("/api/google/business/reviews", { params: { location_id: locationId } })
      .then((r) => r.data),
};

// sessionStorage key used to remember which widget to return to once the
// Google OAuth round trip lands back on /dashboard/account.
export const GBP_RETURN_WIDGET_KEY = "gbp_return_widget_id";