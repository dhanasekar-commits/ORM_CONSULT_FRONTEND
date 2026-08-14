import apiClient from "./axiosClient";

export const clickToCallApi = {
  list: () => apiClient.get("/api/click-to-call/widgets").then((r) => r.data),

  create: (name) => apiClient.post("/api/click-to-call/widget", { name }).then((r) => r.data),

  get: (id) => apiClient.get(`/api/click-to-call/widget/${id}`).then((r) => r.data),

  update: (id, payload) =>
    apiClient.put(`/api/click-to-call/widget/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/click-to-call/widget/${id}`),

  duplicate: (id) =>
    apiClient.post(`/api/click-to-call/widget/${id}/duplicate`).then((r) => r.data),

  publish: (id) =>
    apiClient.post(`/api/click-to-call/widget/${id}/publish`).then((r) => r.data),

  preview: (id) =>
    apiClient.post(`/api/click-to-call/widget/${id}/preview`).then((r) => r.data),
};