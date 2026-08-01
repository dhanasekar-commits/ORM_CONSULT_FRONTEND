import apiClient from "../../../api/axiosClient";

// Static metadata used across the UI (icons, display names, character limits)
export const PLATFORM_META = {
  linkedin: { label: "LinkedIn", icon: "/icons/linkedin.svg", charLimit: 3000, supportsVideo: true },
  facebook: { label: "Facebook", icon: "/icons/facebook.svg", charLimit: 63206, supportsVideo: true },
  instagram: { label: "Instagram", icon: "/icons/instagram.svg", charLimit: 2200, supportsVideo: true },
  twitter: { label: "X (Twitter)", icon: "/icons/twitter.svg", charLimit: 280, supportsVideo: true },
  youtube: { label: "YouTube", icon: "/icons/youtube.svg", charLimit: 5000, supportsVideo: true },
  pinterest: { label: "Pinterest", icon: "/icons/pinterest.svg", charLimit: 500, supportsVideo: false },
};
export const PLATFORMS = Object.keys(PLATFORM_META);
export const getPlatformMeta = (platform) => PLATFORM_META[platform] || null;

export const getCharLimit = (platform) => PLATFORM_META[platform]?.charLimit ?? Infinity;

// Ask the backend for live platform status (rate limits, connection health, etc.)
export const getPlatformStatus = async () => {
  const response = await apiClient.get("/api/social/platforms/status");
  return response.data;
};

// Validate post content against a specific platform's rules before submitting
export const validateForPlatform = (platform, content) => {
  const limit = getCharLimit(platform);
  if (content.length > limit) {
    return {
      valid: false,
      message: `${PLATFORM_META[platform]?.label || platform} posts must be under ${limit} characters.`,
    };
  }
  return { valid: true, message: "" };
};