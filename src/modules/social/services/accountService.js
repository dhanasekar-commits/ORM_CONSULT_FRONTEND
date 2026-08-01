import apiClient from "../../../api/axiosClient";

export const getConnectedAccounts = async () => {
  const response = await apiClient.get("/api/social/accounts");
  return response.data;
};

// Real OAuth flow: backend returns the platform's authorization URL,
// which we redirect the browser to directly.
export const getConnectUrl = async (platform) => {
  const response = await apiClient.get(`/api/social/oauth/${platform}/connect`);
  return response.data.auth_url;
};

export const connectAccount = async (payload) => {
  const response = await apiClient.post("/api/social/accounts/connect", payload);
  return response.data;
};

export const disconnectAccount = async (accountId) => {
  await apiClient.delete(`/api/social/accounts/${accountId}`);
};