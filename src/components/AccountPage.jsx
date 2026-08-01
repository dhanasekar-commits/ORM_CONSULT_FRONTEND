import { useRef, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { accountApi } from "../api/account.js";
import { API_BASE_URL } from "../api/axiosClient.js";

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
