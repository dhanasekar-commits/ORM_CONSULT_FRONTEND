import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { accountApi } from "../api/account.js";
import { API_BASE_URL } from "../api/axiosClient.js";
import { googleBusinessApi, GBP_RETURN_WIDGET_KEY } from "../api/googleBusiness.js";

const ROLE_OPTIONS = [
  { value: "owner", label: "I own a business and manage its website." },
  { value: "employee", label: "I'm an employee. I work with our company's website." },
  { value: "freelancer", label: "I'm a freelancer. I work with my clients' websites." },
  { value: "agency", label: "I represent an agency. We work with our clients' websites." },
];

const INDUSTRY_OPTIONS = [
  "Marketing & Advertising",
  "E-commerce & Retail",
  "Technology & Software",
  "Real Estate",
  "Healthcare",
  "Education",
  "Finance & Insurance",
  "Hospitality & Travel",
  "Media & Entertainment",
  "Other",
];

function initialsFor(user) {
  const first = user?.first_name || user?.name?.split(" ")[0] || "";
  const last = user?.last_name || user?.name?.split(" ")[1] || "";
  return `${first[0] || ""}${last[0] || ""}`.toUpperCase() || "?";
}

function AccountPage() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Google redirects here (backend-hardcoded) after OAuth approval, as
  // /dashboard/account?connected=google_business. Pick that up, run the
  // initial Business Profile sync, then send the user back to whichever
  // widget they started the connection from (if any).
  const [googleSyncStatus, setGoogleSyncStatus] = useState(null); // null | "syncing" | "done" | "partial" | "error"
  const [googleSyncError, setGoogleSyncError] = useState("");

  useEffect(() => {
    if (searchParams.get("connected") !== "google_business") return;

    setGoogleSyncStatus("syncing");
    googleBusinessApi
      .sync()
      .then((result) => {
        // sync_all now returns inline error info instead of throwing
        if (result.error_stage) {
          // Partial success — accounts/locations may have synced but reviews failed
          setGoogleSyncStatus("partial");
          setGoogleSyncError(
            `Stage: ${result.error_stage}. ${result.error_detail || "Unknown error"}`
          );
        } else {
          setGoogleSyncStatus("done");
        }
        const returnWidgetId = sessionStorage.getItem(GBP_RETURN_WIDGET_KEY);
        sessionStorage.removeItem(GBP_RETURN_WIDGET_KEY);
        // Clear the query param either way so a page refresh doesn't re-sync.
        setSearchParams({}, { replace: true });
        if (returnWidgetId && !result.error_stage) {
          navigate(`/dashboard/widgets/${returnWidgetId}/edit`, { replace: true });
        }
      })
      .catch((err) => {
        setGoogleSyncStatus("error");
        setGoogleSyncError(
          err.response?.data?.detail || err.message || "Could not reach the sync endpoint."
        );
        setSearchParams({}, { replace: true });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const [form, setForm] = useState({
    first_name: user?.first_name || user?.name?.split(" ")[0] || "",
    last_name: user?.last_name || user?.name?.split(" ").slice(1).join(" ") || "",
    website: user?.website || "",
    date_of_birth: user?.date_of_birth || "",
    phone_number: user?.phone_number || "",
    professional_role: user?.professional_role || "owner",
    company_industry: user?.company_industry || "",
  });

  const [avatarUploading, setAvatarUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function handleChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setAvatarUploading(true);
    setError("");
    try {
      const updated = await accountApi.uploadAvatar(file);
      updateUser(updated);
    } catch (err) {
      setError("Could not upload that photo. Try a smaller PNG/JPEG.");
    } finally {
      setAvatarUploading(false);
      e.target.value = "";
    }
  }

  async function handleAvatarRemove() {
    setAvatarUploading(true);
    setError("");
    try {
      const updated = await accountApi.removeAvatar();
      updateUser(updated);
    } catch (err) {
      setError("Could not remove the photo.");
    } finally {
      setAvatarUploading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      const updated = await accountApi.updateProfile(form);
      updateUser(updated);
      setSaved(true);
    } catch (err) {
      setError("Could not save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const avatarSrc = user?.avatar_url ? `${API_BASE_URL}${user.avatar_url}` : null;

  return (
    <div className="max-w-3xl">
      <h1 className="mb-1 text-2xl font-semibold text-gray-900">Account</h1>
      <p className="mb-6 text-sm text-gray-500">{user?.email}</p>

      {googleSyncStatus === "syncing" && (
        <div className="mb-6 rounded-lg border border-primary-100 bg-primary-50 px-4 py-3 text-sm text-primary-700">
          Google Business Profile connected — syncing your accounts and locations…
        </div>
      )}
      {googleSyncStatus === "done" && (
        <div className="mb-6 rounded-lg border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
          Google Business Profile synced. Head back to your Google Reviews widget to pick a location.
        </div>
      )}
      {googleSyncStatus === "partial" && (
        <div className="mb-6 rounded-lg border border-amber-100 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          <p className="font-medium">
            Google connected, but the sync partially failed.
          </p>
          {googleSyncError && (
            <p className="mt-1 text-xs text-amber-600 break-words">{googleSyncError}</p>
          )}
          <p className="mt-1 text-xs">
            Open your Google Reviews widget and use "Sync Now" to try again.
          </p>
        </div>
      )}
      {googleSyncStatus === "error" && (
        <div className="mb-6 rounded-lg border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <p className="font-medium">
            Google connected, but the initial sync failed.
          </p>
          {googleSyncError && (
            <p className="mt-1 text-xs text-red-600 break-words">{googleSyncError}</p>
          )}
          <p className="mt-1 text-xs">
            Open your Google Reviews widget and use "Sync Now" to try again.
          </p>
        </div>
      )}

      <div className="space-y-8 rounded-xl border border-gray-100 bg-white p-6 sm:p-8">
        {/* Photo */}
        <div>
          <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-900">
            Photo
            <span
              className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-gray-300 text-[9px] text-gray-400"
              title="Shown on your account and team invites"
            >
              ?
            </span>
          </p>
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-50">
              {avatarSrc ? (
                <img src={avatarSrc} alt="Profile" className="h-full w-full object-cover" />
              ) : (
                <span className="text-sm font-semibold text-gray-400">{initialsFor(user)}</span>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm font-medium">
              <button
                type="button"
                disabled={avatarUploading}
                onClick={() => fileInputRef.current?.click()}
                className="text-primary-600 hover:underline disabled:opacity-50"
              >
                {avatarUploading ? "Uploading…" : "Upload"}
              </button>
              {avatarSrc && (
                <button
                  type="button"
                  disabled={avatarUploading}
                  onClick={handleAvatarRemove}
                  className="text-gray-500 hover:underline disabled:opacity-50"
                >
                  Remove
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarUpload}
            />
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* First / Last name */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-900">First Name</label>
            <input
              type="text"
              value={form.first_name}
              onChange={(e) => handleChange("first_name", e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-900">Last Name</label>
            <input
              type="text"
              value={form.last_name}
              onChange={(e) => handleChange("last_name", e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Website / DOB / Phone */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-900">Website</label>
            <input
              type="text"
              placeholder="https://example.com"
              value={form.website}
              onChange={(e) => handleChange("website", e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-900">Date Of Birth</label>
            <input
              type="date"
              value={form.date_of_birth}
              onChange={(e) => handleChange("date_of_birth", e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-gray-900">Phone Number</label>
            <input
              type="tel"
              placeholder="+1 555 000 0000"
              value={form.phone_number}
              onChange={(e) => handleChange("phone_number", e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
        </div>

        {/* Professional Role */}
        <div>
          <label className="mb-3 block text-sm font-semibold text-gray-900">Professional Role</label>
          <div className="space-y-3">
            {ROLE_OPTIONS.map((opt) => (
              <label key={opt.value} className="flex cursor-pointer items-center gap-3 text-sm text-gray-700">
                <input
                  type="radio"
                  name="professional_role"
                  value={opt.value}
                  checked={form.professional_role === opt.value}
                  onChange={(e) => handleChange("professional_role", e.target.value)}
                  className="h-4 w-4 accent-primary-600"
                />
                {opt.label}
              </label>
            ))}
          </div>
        </div>

        {/* Company Industry */}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-gray-900">Your Company Industry</label>
          <select
            value={form.company_industry}
            onChange={(e) => handleChange("company_industry", e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">Select an industry…</option>
            {INDUSTRY_OPTIONS.map((industry) => (
              <option key={industry} value={industry}>
                {industry}
              </option>
            ))}
          </select>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-green-600">Saved.</p>}

        <div className="flex justify-end border-t border-gray-100 pt-6">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="gradient-btn rounded-lg px-5 py-2.5 text-sm disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AccountPage;