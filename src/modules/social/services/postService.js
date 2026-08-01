import apiClient from "../../../api/axiosClient";

export const getPosts = async (status) => {
  const response = await apiClient.get("/api/social/posts", {
    params: status ? { status } : {},
  });
  return response.data;
};

export const getPost = async (id) => {
  const response = await apiClient.get(`/api/social/posts/${id}`);
  return response.data;
};

export const createPost = async (payload) => {
  const response = await apiClient.post("/api/social/posts", payload);
  return response.data;
};

export const updatePost = async (id, payload) => {
  const response = await apiClient.put(`/api/social/posts/${id}`, payload);
  return response.data;
};

export const deletePost = async (id) => {
  await apiClient.delete(`/api/social/posts/${id}`);
};

export const getCalendarPosts = async (start, end) => {
  const response = await apiClient.get("/api/social/posts/calendar", {
    params: { start, end },
  });
  return response.data;
};

export const uploadMedia = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await apiClient.post("/api/social/uploads/media", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data.media_url;
};

export const publishPostNow = async (id) => {
  const response = await apiClient.post(`/api/social/posts/${id}/publish-now`);
  return response.data;
};