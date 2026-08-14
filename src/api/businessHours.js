import apiClient from "./axiosClient";

export const businessHoursApi = {
  list: () => apiClient.get("/api/business-hours/widgets").then((r) => r.data),

  create: (name) => apiClient.post("/api/business-hours/widget", { name }).then((r) => r.data),

  get: (id) => apiClient.get(`/api/business-hours/widget/${id}`).then((r) => r.data),

  update: (id, payload) =>
    apiClient.put(`/api/business-hours/widget/${id}`, payload).then((r) => r.data),

  remove: (id) => apiClient.delete(`/api/business-hours/widget/${id}`),

  duplicate: (id) =>
    apiClient.post(`/api/business-hours/widget/${id}/duplicate`).then((r) => r.data),

  publish: (id) =>
    apiClient.post(`/api/business-hours/widget/${id}/publish`).then((r) => r.data),

  preview: (id) =>
    apiClient.post(`/api/business-hours/widget/${id}/preview`).then((r) => r.data),

  // Reuses the existing Social Icons media-upload endpoint (returns
  // { media_url }) -- no new backend upload route needed for the Location
  // Photo picker.
  uploadPhoto: (file) => {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient
      .post("/api/social/uploads/media", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },
};