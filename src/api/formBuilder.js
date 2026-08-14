import apiClient from "./axiosClient";

export const formBuilderApi = {
  list: () => apiClient.get("/api/form-builder/widgets").then((r) => r.data),

  create: (name) => apiClient.post("/api/form-builder/widget", { name }).then((r) => r.data),

  get: (id) => apiClient.get(`/api/form-builder/widget/${id}`).then((r) => r.data),

  update: (id, payload) =>
    apiClient.put(`/api/form-builder/widget/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/form-builder/widget/${id}`),

  duplicate: (id) =>
    apiClient.post(`/api/form-builder/widget/${id}/duplicate`).then((r) => r.data),

  publish: (id) =>
    apiClient.post(`/api/form-builder/widget/${id}/publish`).then((r) => r.data),

  preview: (id) =>
    apiClient.post(`/api/form-builder/widget/${id}/preview`).then((r) => r.data),

  submissions: (id) =>
    apiClient.get(`/api/form-builder/widget/${id}/submissions`).then((r) => r.data),
    
  deleteSubmission: (widgetId, submissionId) =>
    apiClient.delete(`/api/form-builder/widget/${widgetId}/submissions/${submissionId}`),
};
