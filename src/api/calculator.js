import apiClient, { API_BASE_URL } from "./axiosClient";

export const calculatorApi = {
  list: () =>
    apiClient.get("/api/calculator/widgets").then((r) => r.data),

  create: (name, calculator_type) =>
    apiClient
      .post("/api/calculator/widgets", { name, calculator_type })
      .then((r) => r.data),

  get: (id) =>
    apiClient.get(`/api/calculator/widgets/${id}`).then((r) => r.data),

  update: (id, payload) =>
    apiClient
      .put(`/api/calculator/widgets/${id}`, payload)
      .then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/calculator/widgets/${id}`),

  duplicate: (id) =>
    apiClient
      .post(`/api/calculator/widgets/${id}/duplicate`)
      .then((r) => r.data),

  publish: (id) =>
    apiClient
      .post(`/api/calculator/widgets/${id}/publish`)
      .then((r) => r.data),

  // Server-side calculation (authenticated)
  calculate: (calculator_type, inputs) =>
    apiClient
      .post("/api/calculator/calculate", { calculator_type, inputs })
      .then((r) => r.data),

  // Public endpoint used by embed script
  getPublic: (id) =>
    apiClient
      .get(`/api/calculator/public/${id}`)
      .then((r) => r.data),
};

export { API_BASE_URL };
