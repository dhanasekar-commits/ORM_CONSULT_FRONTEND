import apiClient from "./axiosClient";

export const widgetsApi = {
  list: () => apiClient.get("/api/widgets").then((r) => r.data),

  create: (payload) => apiClient.post("/api/widgets", payload).then((r) => r.data),

  get: (id) => apiClient.get(`/api/widgets/${id}`).then((r) => r.data),

  update: (id, payload) =>
    apiClient.put(`/api/widgets/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/widgets/${id}`),

  searchPlace: (query) =>
    apiClient
      .get("/api/google/search-place", { params: { query } })
      .then((r) => r.data),

  connectSource: (id, place_id) =>
    apiClient.post(`/api/widgets/${id}/connect-source`, { place_id }).then((r) => r.data),

  connectMapsSource: (id, mapsInput) =>
    apiClient.post(`/api/widgets/${id}/connect-source`, { maps_input: mapsInput }).then((r) => r.data),

  // Connects a widget to an already-synced Google Business Profile location
  // (locationId = the local db id from googleBusinessApi.getLocations()).
  // No Places API call, no 5-review cap.
  connectBusinessLocation: (id, locationId) =>
    apiClient
      .post(`/api/widgets/${id}/connect-business-location`, { location_id: locationId })
      .then((r) => r.data),

  // Detaches whatever business is connected (Places or Business Profile)
  // and clears cached reviews. Does not revoke the Google OAuth connection.
  disconnectSource: (id) => apiClient.delete(`/api/widgets/${id}/connect-source`),

  refreshReviews: (id) =>
    apiClient.post(`/api/widgets/${id}/refresh-reviews`).then((r) => r.data),

  updateReviewFlags: (widgetId, reviewId, payload) =>
    apiClient
      .patch(`/api/widgets/${widgetId}/reviews/${reviewId}`, payload)
      .then((r) => r.data),
};