import { useState } from "react";
import { connectAccount, getConnectUrl } from "../services/accountService";
import { getPlatformMeta } from "../services/platformService";
import Modal from "../shared/components/Modal";
import Input from "../shared/components/Input";
import Button from "../shared/components/Button";

// Platforms with real OAuth wired up on the backend. Clicking Connect for
// these redirects straight to the platform's own consent screen.
// Add a platform here once its backend OAuth router exists.
const OAUTH_ENABLED_PLATFORMS = ["linkedin", "twitter"];

const PlatformConnectButton = ({ platform, onConnected }) => {
  const meta = getPlatformMeta(platform);
  const isOAuthEnabled = OAUTH_ENABLED_PLATFORMS.includes(platform);

  const [isOpen, setIsOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    if (submitting) return;
    setIsOpen(false);
    setUsername("");
    setError("");
  };

  // Real OAuth: ask the backend for the platform's authorization URL,
  // then send the browser there directly.
  const handleOAuthConnect = async () => {
    setSubmitting(true);
    setError("");
    try {
      const authUrl = await getConnectUrl(platform);
      window.location.href = authUrl;
    } catch (err) {
      setSubmitting(false);
      setError(err?.response?.data?.detail || `Could not start ${meta?.label || platform} connection.`);
    }
  };

  // Manual fallback for platforms without OAuth wired up yet
  const handleManualConnect = async () => {
    if (!username.trim()) {
      setError(`Enter your ${meta?.label || platform} username/ID`);
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      const account = await connectAccount({
        platform,
        platform_username: username.trim(),
        access_token: "manual-placeholder-token",
      });
      onConnected?.(account);
      handleClose();
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not connect account.");
    } finally {
      setSubmitting(false);
    }
  };

  if (isOAuthEnabled) {
    return (
      <>
        <button
          onClick={handleOAuthConnect}
          disabled={submitting}
          className="flex items-center gap-2 bg-white border border-gray-300 hover:border-indigo-400 text-sm font-medium text-gray-700 px-4 py-2 rounded-lg transition disabled:opacity-60"
        >
          <img src={meta?.icon || "/icons/default.svg"} alt={platform} className="w-4 h-4" />
          {submitting ? "Redirecting..." : `Connect ${meta?.label || platform}`}
        </button>
        {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
      </>
    );
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-white border border-gray-300 hover:border-indigo-400 text-sm font-medium text-gray-700 px-4 py-2 rounded-lg transition"
      >
        <img src={meta?.icon || "/icons/default.svg"} alt={platform} className="w-4 h-4" />
        Connect {meta?.label || platform}
      </button>

      <Modal
        isOpen={isOpen}
        onClose={handleClose}
        title={`Connect ${meta?.label || platform}`}
        footer={
          <>
            <Button variant="secondary" onClick={handleClose} disabled={submitting}>
              Cancel
            </Button>
            <Button onClick={handleManualConnect} loading={submitting}>
              Connect
            </Button>
          </>
        }
      >
        <p className="mb-4">
          Enter your {meta?.label || platform} username or ID. We'll use this to link posts to
          your account. (Real OAuth login for this platform is coming soon.)
        </p>
        <Input
          label={`${meta?.label || platform} username`}
          name="platform_username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder={`e.g. your_${platform}_handle`}
          error={error}
          autoFocus
        />
      </Modal>
    </>
  );
};

export default PlatformConnectButton;