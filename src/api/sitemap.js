import apiClient, { API_BASE_URL } from "./axiosClient";

// Replaces sitemapzip's standalone src/api/sitemapApi.js, which had its own
// axios instance pointed at :8001 with no auth. Now goes through the shared
// apiClient (JWT attached automatically) and the merged /api/sitemap/* prefix.

export const getSitemapAPI = async () => {
  const response = await apiClient.get("/api/sitemap/generate");
  return response.data;
};

export const generateSitemapAPI = async (websiteUrl) => {
  const response = await apiClient.post("/api/sitemap/generate", {
    url: websiteUrl,
  });
  return response.data;
};

export const getSitemapHistory = async () => {
  const response = await apiClient.get("/api/sitemap/history");
  return response.data;
};

export const downloadXML = () => {
  // Auth-protected now, so this can't just be a bare window.open like before —
  // the request needs the JWT header, so fetch the file with apiClient and
  // trigger the browser download from the blob response instead.
  apiClient
    .get("/api/sitemap/download-xml", { responseType: "blob" })
    .then((response) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "sitemap.xml");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    });
};

export { API_BASE_URL };
