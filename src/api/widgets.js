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

  refreshReviews: (id) =>
    apiClient.post(`/api/widgets/${id}/refresh-reviews`).then((r) => r.data),

  updateReviewFlags: (widgetId, reviewId, payload) =>
    apiClient
      .patch(`/api/widgets/${widgetId}/reviews/${reviewId}`, payload)
      .then((r) => r.data),
};
