import apiClient from "./axiosClient";

export const contactFormApi = {
  list: () => apiClient.get("/api/contact-form/widgets").then((r) => r.data),

  create: (name) => apiClient.post("/api/contact-form/widget", { name }).then((r) => r.data),

  get: (id) => apiClient.get(`/api/contact-form/widget/${id}`).then((r) => r.data),

  update: (id, payload) =>
    apiClient.put(`/api/contact-form/widget/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/contact-form/widget/${id}`),

  duplicate: (id) =>
    apiClient.post(`/api/contact-form/widget/${id}/duplicate`).then((r) => r.data),

  publish: (id) =>
    apiClient.post(`/api/contact-form/widget/${id}/publish`).then((r) => r.data),

  preview: (id) =>
    apiClient.post(`/api/contact-form/widget/${id}/preview`).then((r) => r.data),

  submissions: (id) =>
    apiClient.get(`/api/contact-form/widget/${id}/submissions`).then((r) => r.data),
};