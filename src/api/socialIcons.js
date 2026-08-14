import apiClient from "./axiosClient";

export const socialIconsApi = {
  list: () => apiClient.get("/api/social-icons/widgets").then((r) => r.data),

  create: (name) => apiClient.post("/api/social-icons/widget", { name }).then((r) => r.data),

  get: (id) => apiClient.get(`/api/social-icons/widget/${id}`).then((r) => r.data),

  update: (id, payload) =>
    apiClient.put(`/api/social-icons/widget/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/social-icons/widget/${id}`),

  duplicate: (id) =>
    apiClient.post(`/api/social-icons/widget/${id}/duplicate`).then((r) => r.data),

  publish: (id) =>
    apiClient.post(`/api/social-icons/widget/${id}/publish`).then((r) => r.data),

  preview: (id) =>
    apiClient.post(`/api/social-icons/widget/${id}/preview`).then((r) => r.data),
};
