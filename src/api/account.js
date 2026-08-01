import apiClient from "./axiosClient";

export const accountApi = {
  updateProfile: async (fields) => {
    const response = await apiClient.put("http://127.0.0.1:8000/api/auth/me", fields);
    return response.data;
  },

  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post("http://127.0.0.1:8000/api/auth/me/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  },

  removeAvatar: async () => {
    const response = await apiClient.delete("http://127.0.0.1:8000/api/auth/me/avatar");
    return response.data;
  },
};
