import apiClient from "./axiosClient";

export const cookieConsentApi = {
  list: () => apiClient.get("/api/cookie-consent/widgets").then((r) => r.data),

  create: (name) => apiClient.post("/api/cookie-consent/widget", { name }).then((r) => r.data),

  get: (id) => apiClient.get(`/api/cookie-consent/widget/${id}`).then((r) => r.data),

  update: (id, payload) => apiClient.put(`/api/cookie-consent/widget/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/cookie-consent/widget/${id}`),

  duplicate: (id) => apiClient.post(`/api/cookie-consent/widget/${id}/duplicate`).then((r) => r.data),

  publish: (id) => apiClient.post(`/api/cookie-consent/widget/${id}/publish`).then((r) => r.data),

  preview: (id) => apiClient.post(`/api/cookie-consent/widget/${id}/preview`).then((r) => r.data),
};
