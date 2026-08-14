import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Pencil,
  LayoutGrid,
  Palette,
  Settings as SettingsIcon,
  Clock,
  Calendar,
  Building2,
  Phone,
  Mail,
  MapPin,
  Globe,
  Image as ImageIcon,
  Plus,
  Trash2,
  ChevronDown,
  ChevronRight,
  CloudCheck,
  X,
  CheckCircle2,
} from "lucide-react";
import { businessHoursApi } from "../api/businessHours.js";
import { API_BASE_URL } from "../api/axiosClient.js";
import BusinessHoursPreview, {
  DAY_NAMES,
  CTA_TYPE_META,
  formatDayLabel,
} from "../shared/components/BusinessHoursPreview.jsx";

const TIMEZONES = [
  "UTC",
  "Asia/Kolkata",
  "Asia/Dubai",
  "Asia/Singapore",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Australia/Sydney",
];

/** Always return a safe day object — open_time and close_time default to safe values */
function emptyDay(day_of_week) {
  return {
    day_of_week,
    is_closed: true,
    is_24_hours: false,
    open_time: "09:00",
    close_time: "18:00",
  };
}

/** Normalise a raw day from the API so it always has safe time strings */
function normaliseDay(day) {
  return {
    ...day,
    open_time:  day.open_time  || "09:00",
    close_time: day.close_time || "18:00",
  };
}

// Removed redundant definitions in favor of shared component imports
// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

function Section({ title, icon, isOpen, onToggle, children }) {
  return (
    <div className="rounded-lg border border-gray-700/50 bg-[#282828] overflow-hidden">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between p-3 text-left hover:bg-[#2E2E2E] transition-colors"
      >
        <span className="flex items-center gap-2 text-xs font-semibold text-white">
          {icon} {title}
        </span>
        <ChevronRight
          size={14}
          className={`text-gray-400 transition-transform ${isOpen ? "rotate-90" : ""}`}
        />
      </button>
      {isOpen && <div className="border-t border-gray-700/50 p-3">{children}</div>}
    </div>
  );
}

function LayoutToggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between rounded-lg bg-[#2E2E2E] border border-gray-700/50 px-3 py-2.5 cursor-pointer hover:bg-[#333] transition-colors">
      <span className="text-xs text-gray-200">{label}</span>
      <div
        onClick={() => onChange(!checked)}
        className={`relative h-5 w-9 rounded-full transition-colors cursor-pointer ${
          checked ? "bg-emerald-500" : "bg-gray-600"
        }`}
      >
        <span
          className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-4" : "translate-x-0.5"
          }`}
        />
      </div>
    </label>
  );
}

function TextField({ icon, label, value, field, onChange, onBlur, placeholder }) {
  return (
    <div>
      <label className="mb-1 flex items-center gap-1.5 text-[11px] text-gray-400">
        {icon} {label}
      </label>
      <input
        type="text"
        value={value || ""}
        onChange={(e) => onChange(field, e.target.value)}
        onBlur={(e) => onBlur(field, e.target.value)}
        placeholder={placeholder}
        className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Day row component — inline expand with fixed toggle logic
// ---------------------------------------------------------------------------
function DayRow({ day, idx, expanded, onToggleExpand, onUpdate }) {
  const isExpanded = expanded === idx;

  function handleClosedToggle() {
    if (day.is_closed) {
      // Opening the day — always supply valid default times
      onUpdate(idx, {
        is_closed: false,
        is_24_hours: false,
        open_time:  day.open_time  || "09:00",
        close_time: day.close_time || "18:00",
      });
    } else {
      onUpdate(idx, { is_closed: true, is_24_hours: false });
    }
  }

  function handle24Toggle() {
    if (day.is_24_hours) {
      onUpdate(idx, {
        is_24_hours: false,
        is_closed: false,
        open_time:  day.open_time  || "09:00",
        close_time: day.close_time || "18:00",
      });
    } else {
      onUpdate(idx, { is_24_hours: true, is_closed: false });
    }
  }

  function handleOpenTime(val) {
    onUpdate(idx, {
      open_time: val,
      is_closed: false,
      is_24_hours: false,
    });
  }

  function handleCloseTime(val) {
    onUpdate(idx, {
      close_time: val,
      is_closed: false,
      is_24_hours: false,
    });
  }

  return (
    <div className="rounded-lg bg-[#2E2E2E] border border-gray-700/50 overflow-hidden">
      {/* Summary row */}
      <button
        onClick={() => onToggleExpand(isExpanded ? null : idx)}
        className="flex w-full items-center justify-between p-3 text-left hover:bg-[#343434] transition-colors"
      >
        <span className="text-xs font-medium text-white">{DAY_NAMES[idx]}</span>
        <span className="flex items-center gap-2 text-xs text-gray-400">
          <span className={day.is_closed ? "text-gray-500" : "text-emerald-400"}>
            {formatDayLabel(day)}
          </span>
          <ChevronDown
            size={13}
            className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
          />
        </span>
      </button>

      {/* Expanded controls */}
      {isExpanded && (
        <div className="border-t border-gray-700/50 p-3 space-y-3 bg-[#282828]">
          {/* Closed toggle */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-300">Closed</span>
            <button
              type="button"
              onClick={handleClosedToggle}
              className={`relative h-5 w-9 rounded-full transition-colors ${
                day.is_closed ? "bg-red-500/80" : "bg-gray-600"
              }`}
            >
              <span
                className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                  day.is_closed ? "translate-x-4" : "translate-x-0.5"
                }`}
              />
            </button>
          </div>

          {/* Open 24 hours toggle - only shown when not closed */}
          {!day.is_closed && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-300">Open 24 hours</span>
              <button
                type="button"
                onClick={handle24Toggle}
                className={`relative h-5 w-9 rounded-full transition-colors ${
                  day.is_24_hours ? "bg-emerald-500" : "bg-gray-600"
                }`}
              >
                <span
                  className={`absolute left-0 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                    day.is_24_hours ? "translate-x-4" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          )}

          {/* Time inputs - only shown when open and not 24h */}
          {!day.is_closed && !day.is_24_hours && (
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={day.open_time || "09:00"}
                onChange={(e) => handleOpenTime(e.target.value)}
                className="flex-1 rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
              <span className="text-gray-500 text-xs">-</span>
              <input
                type="time"
                value={day.close_time || "18:00"}
                onChange={(e) => handleCloseTime(e.target.value)}
                className="flex-1 rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Removed inline LivePreview component in favor of the shared BusinessHoursPreview

// ---------------------------------------------------------------------------
// Main editor page
// ---------------------------------------------------------------------------
function BusinessHoursEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [widget, setWidget]                 = useState(null);
  const [loading, setLoading]               = useState(true);
  const [saving, setSaving]                 = useState(false);
  const [error, setError]                   = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savedFlash, setSavedFlash]         = useState(false);

  const [activeTab, setActiveTab]           = useState("content");
  const [expandedDay, setExpandedDay]       = useState(null);
  const [openSection, setOpenSection]       = useState("hours");
  const [previewHoursOpen, setPreviewHoursOpen] = useState(false);
  const [showAddException, setShowAddException] = useState(false);
  const [newException, setNewException]     = useState({
    date: "", label: "", is_closed: true, open_time: "09:00", close_time: "18:00",
  });

  // Debounce timer for text-field auto-saves
  const saveTimer = useRef(null);

  useEffect(() => {
    loadWidget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadWidget() {
    setLoading(true);
    try {
      const data = await businessHoursApi.get(id);
      // Normalise every day to have safe time strings
      if (Array.isArray(data.hours)) {
        data.hours = data.hours.map(normaliseDay);
      }
      setWidget(data);
      setPreviewHoursOpen((data.style || {}).hoursDefaultCollapsed === false);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load widget. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  /** Send an update to the server and sync the widget from the response. */
  async function saveToServer(updatedFields) {
    try {
      const saved = await businessHoursApi.update(id, updatedFields);
      // Re-normalise hours from the server response
      if (Array.isArray(saved.hours)) {
        saved.hours = saved.hours.map(normaliseDay);
      }
      setWidget(saved);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1500);
    } catch (err) {
      console.error("Save error", err);
      alert("Failed to save: " + (err.response?.data?.detail || err.message));
    }
  }

  /**
   * Optimistically update local state and persist to the server.
   * For hours/exceptions/buttons/style the save is immediate.
   * Text fields use a debounced save via scheduleFieldSave.
   */
  function updateWidgetState(updatedFields) {
    setWidget((prev) => ({ ...prev, ...updatedFields }));
    saveToServer(updatedFields);
  }

  function scheduleFieldSave(field, value) {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveToServer({ [field]: value });
    }, 600);
  }

  async function handlePublishToggle() {
    setSaving(true);
    try {
      const res = await businessHoursApi.publish(id);
      setWidget(res);
    } catch (err) {
      alert("Failed to change status: " + (err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  }

  // ---- Weekly hours ----
  function handleUpdateDay(index, fields) {
    const currentHours =
      widget.hours && widget.hours.length === 7
        ? widget.hours
        : DAY_NAMES.map((_, i) => emptyDay(i));

    const newHours = currentHours.map((d, i) => {
      if (i !== index) return d;
      const merged = { ...d, ...fields };
      // Always ensure time strings are present when not closed or 24h
      if (!merged.is_closed && !merged.is_24_hours) {
        merged.open_time  = merged.open_time  || "09:00";
        merged.close_time = merged.close_time || "18:00";
      }
      return merged;
    });

    updateWidgetState({ hours: newHours });
  }

  // ---- Date-specific exceptions ----
  function handleAddException() {
    if (!newException.date) return;
    const exceptions = [...(widget.exceptions || []), { ...newException }];
    updateWidgetState({ exceptions });
    setShowAddException(false);
    setNewException({ date: "", label: "", is_closed: true, open_time: "09:00", close_time: "18:00" });
  }

  function handleDeleteException(index) {
    const exceptions = (widget.exceptions || []).filter((_, i) => i !== index);
    updateWidgetState({ exceptions });
  }

  // ---- CTA buttons ----
  function handleUpdateButton(index, fields) {
    const buttons = [...(widget.cta_buttons || [])];
    buttons[index] = { ...buttons[index], ...fields };
    updateWidgetState({ cta_buttons: buttons });
  }

  function handleAddCustomButton() {
    const buttons = [
      ...(widget.cta_buttons || []),
      {
        button_type: "custom",
        label: "New Button",
        value: "https://",
        enabled: true,
        sort_order: (widget.cta_buttons || []).length,
      },
    ];
    updateWidgetState({ cta_buttons: buttons });
  }

  function handleDeleteButton(index) {
    const buttons = (widget.cta_buttons || []).filter((_, i) => i !== index);
    updateWidgetState({ cta_buttons: buttons });
  }

  // ---- Location photo ----
  async function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploadingPhoto(true);
    try {
      const { media_url } = await businessHoursApi.uploadPhoto(file);
      await saveToServer({ location_photo_url: media_url });
      setWidget((prev) => ({ ...prev, location_photo_url: media_url }));
    } catch (err) {
      alert("Failed to upload photo: " + (err.response?.data?.detail || err.message));
    } finally {
      setUploadingPhoto(false);
    }
  }

  // ---- Style ----
  function handleStyleChange(fields) {
    const updatedStyle = { ...(widget.style || {}), ...fields };
    updateWidgetState({ style: updatedStyle });
  }

  // ---- Plain text fields ----
  function handleLocalChange(field, value) {
    setWidget((prev) => ({ ...prev, [field]: value }));
  }
  function handleFieldBlur(field, value) {
    scheduleFieldSave(field, value);
  }

  // Loading screen
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#121212] text-white">
        <div className="flex flex-col items-center gap-3">
          <Clock size={32} className="animate-pulse text-emerald-500" />
          <p className="text-sm text-gray-400">Loading Business Hours Editor...</p>
        </div>
      </div>
    );
  }

  if (!widget) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#121212] text-white p-6">
        <p className="text-sm text-red-400">{error || "Widget not found"}</p>
        <button
          onClick={() => navigate("/dashboard/widgets/business-hours")}
          className="mt-4 rounded-lg bg-gray-700 px-4 py-2 text-xs font-semibold text-white hover:bg-gray-600"
        >
          Back to Widgets
        </button>
      </div>
    );
  }

  // Derived state
  const hours = widget.hours && widget.hours.length === 7
    ? widget.hours.map(normaliseDay)
    : DAY_NAMES.map((_, i) => emptyDay(i));

  const exceptions = widget.exceptions || [];
  const buttons    = widget.cta_buttons || [];
  const style      = widget.style || {};
  const photoSrc   = widget.location_photo_url
    ? widget.location_photo_url.startsWith("http")
      ? widget.location_photo_url
      : `${API_BASE_URL}${widget.location_photo_url}`
    : null;

  return (
    <div className="flex h-screen flex-col bg-[#121212] text-gray-200 font-sans overflow-hidden">

      {/* TOP HEADER */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-800 bg-[#1E1E1E] px-6 z-10">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-emerald-500/10 text-emerald-500">
            <Clock size={16} />
          </div>
          <span className="text-sm font-semibold text-white">{widget.name}</span>
          <span title={savedFlash ? "Saved" : "Auto-saved"}>
            {savedFlash
              ? <CheckCircle2 size={15} className="text-emerald-400" />
              : <CloudCheck   size={15} className="text-gray-500" />
            }
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePublishToggle}
            disabled={saving}
            className={`rounded-lg px-5 py-1.5 text-xs font-semibold text-white transition-all disabled:opacity-50 ${
              widget.status === "published"
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-emerald-500 hover:bg-emerald-600"
            }`}
          >
            {saving ? "..." : widget.status === "published" ? "Published" : "Publish"}
          </button>
          <button
            onClick={() => navigate("/dashboard/widgets/business-hours")}
            className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-1.5 text-xs font-semibold text-gray-300 hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <div className="flex flex-1 overflow-hidden">

        {/* FAR LEFT NAV ICONS */}
        <aside className="w-16 shrink-0 border-r border-gray-800 bg-[#1A1A1A] flex flex-col items-center py-4 gap-2">
          {[
            { key: "content",  label: "Content",  Icon: Pencil },
            { key: "layout",   label: "Layout",   Icon: LayoutGrid },
            { key: "style",    label: "Style",    Icon: Palette },
            { key: "settings", label: "Settings", Icon: SettingsIcon },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors w-full py-2 ${
                activeTab === key ? "text-white" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              <div
                className={`rounded-xl p-2.5 ${
                  activeTab === key
                    ? "bg-emerald-500/15 text-emerald-400"
                    : "hover:bg-gray-800/50"
                }`}
              >
                <Icon size={18} />
              </div>
              {label}
            </button>
          ))}
        </aside>

        {/* LEFT CONFIG PANEL */}
        <div className="w-80 shrink-0 border-r border-gray-800 bg-[#252525] p-4 overflow-y-auto space-y-3">

          {/* CONTENT TAB */}
          {activeTab === "content" && (
            <>
              {/* Business Hours */}
              <Section
                title="Business Hours"
                icon={<Clock size={14} />}
                isOpen={openSection === "hours"}
                onToggle={() => setOpenSection(openSection === "hours" ? null : "hours")}
              >
                <div className="space-y-1.5">
                  {hours.map((day, idx) => (
                    <DayRow
                      key={idx}
                      day={day}
                      idx={idx}
                      expanded={expandedDay}
                      onToggleExpand={setExpandedDay}
                      onUpdate={handleUpdateDay}
                    />
                  ))}
                </div>
              </Section>

              {/* Date-Specific Hours */}
              <Section
                title="Date-Specific Hours"
                icon={<Calendar size={14} />}
                isOpen={openSection === "dates"}
                onToggle={() => setOpenSection(openSection === "dates" ? null : "dates")}
              >
                <div className="space-y-2">
                  {exceptions.map((exc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-lg bg-[#2E2E2E] border border-gray-700/50 p-2.5"
                    >
                      <div>
                        <p className="text-xs font-medium text-white">{exc.label || exc.date}</p>
                        <p className="text-[11px] text-gray-400">
                          {exc.date} - {exc.is_closed ? "Closed" : `${exc.open_time} - ${exc.close_time}`}
                        </p>
                      </div>
                      <button
                        onClick={() => handleDeleteException(idx)}
                        className="text-gray-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}

                  {showAddException ? (
                    <div className="rounded-lg bg-[#2E2E2E] border border-gray-700/50 p-3 space-y-2">
                      <input
                        type="date"
                        value={newException.date}
                        onChange={(e) => setNewException((p) => ({ ...p, date: e.target.value }))}
                        className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Label, e.g. Christmas Day"
                        value={newException.label}
                        onChange={(e) => setNewException((p) => ({ ...p, label: e.target.value }))}
                        className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-xs text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none"
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-300">Closed all day</span>
                        <input
                          type="checkbox"
                          checked={newException.is_closed}
                          onChange={(e) => setNewException((p) => ({ ...p, is_closed: e.target.checked }))}
                          className="accent-emerald-500"
                        />
                      </div>
                      {!newException.is_closed && (
                        <div className="flex items-center gap-2">
                          <input
                            type="time"
                            value={newException.open_time}
                            onChange={(e) => setNewException((p) => ({ ...p, open_time: e.target.value }))}
                            className="flex-1 rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                          />
                          <span className="text-gray-500 text-xs">-</span>
                          <input
                            type="time"
                            value={newException.close_time}
                            onChange={(e) => setNewException((p) => ({ ...p, close_time: e.target.value }))}
                            className="flex-1 rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                          />
                        </div>
                      )}
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          onClick={() => setShowAddException(false)}
                          className="text-xs text-gray-400 px-2 py-1 hover:text-gray-200"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleAddException}
                          disabled={!newException.date}
                          className="rounded bg-emerald-500 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowAddException(true)}
                      className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-600 py-2 text-xs text-gray-400 hover:border-emerald-500 hover:text-emerald-400 transition-colors"
                    >
                      <Plus size={13} /> Add Date-Specific Hours
                    </button>
                  )}
                </div>
              </Section>

              <p className="px-1 pt-1 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Additional Info
              </p>

              {/* Business Details */}
              <Section
                title="Business Details"
                icon={<Building2 size={14} />}
                isOpen={openSection === "details"}
                onToggle={() => setOpenSection(openSection === "details" ? null : "details")}
              >
                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] text-gray-400">Business Name</label>
                    <input
                      type="text"
                      value={widget.business_name || ""}
                      onChange={(e) => handleLocalChange("business_name", e.target.value)}
                      onBlur={(e) => handleFieldBlur("business_name", e.target.value)}
                      placeholder="Your Business Name"
                      className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-gray-400">Description</label>
                    <textarea
                      rows={3}
                      value={widget.description || ""}
                      onChange={(e) => handleLocalChange("description", e.target.value)}
                      onBlur={(e) => handleFieldBlur("description", e.target.value)}
                      placeholder="A short description of your business..."
                      className="w-full resize-none rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </Section>

              {/* Contacts */}
              <Section
                title="Contacts"
                icon={<Phone size={14} />}
                isOpen={openSection === "contacts"}
                onToggle={() => setOpenSection(openSection === "contacts" ? null : "contacts")}
              >
                <div className="space-y-2.5">
                  <TextField icon={<Phone size={12} />} label="Phone"   value={widget.phone}   field="phone"   onChange={handleLocalChange} onBlur={handleFieldBlur} placeholder="+91 94441 16316" />
                  <TextField icon={<Mail  size={12} />} label="Email"   value={widget.email}   field="email"   onChange={handleLocalChange} onBlur={handleFieldBlur} placeholder="info@yourbusiness.com" />
                  <TextField icon={<MapPin size={12} />} label="Address" value={widget.address} field="address" onChange={handleLocalChange} onBlur={handleFieldBlur} placeholder="Street, City" />
                  <TextField icon={<Globe size={12} />} label="Website" value={widget.website} field="website" onChange={handleLocalChange} onBlur={handleFieldBlur} placeholder="yourbusiness.com" />
                </div>
              </Section>

              {/* CTA Buttons */}
              <Section
                title="CTA Buttons"
                icon={<Plus size={14} />}
                isOpen={openSection === "cta"}
                onToggle={() => setOpenSection(openSection === "cta" ? null : "cta")}
              >
                <div className="space-y-2">
                  {buttons.map((btn, idx) => {
                    const meta = CTA_TYPE_META[btn.button_type] || CTA_TYPE_META.custom;
                    return (
                      <div key={idx} className="rounded-lg bg-[#2E2E2E] border border-gray-700/50 p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          {btn.button_type === "custom" ? (
                            <input
                              type="text"
                              value={btn.label}
                              onChange={(e) => handleUpdateButton(idx, { label: e.target.value })}
                              className="w-32 rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1 text-xs text-white focus:border-emerald-500 focus:outline-none"
                            />
                          ) : (
                            <span className="text-xs font-medium text-white capitalize">
                              {btn.label || meta.defaultLabel}
                            </span>
                          )}
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateButton(idx, { enabled: !btn.enabled })}
                              title={btn.enabled ? "Enabled" : "Disabled"}
                              className={`relative h-4 w-7 rounded-full transition-colors ${
                                btn.enabled ? "bg-emerald-500" : "bg-gray-600"
                              }`}
                            >
                              <span
                                className={`absolute left-0 top-0.5 h-3 w-3 rounded-full bg-white shadow transition-transform ${
                                  btn.enabled ? "translate-x-3.5" : "translate-x-0.5"
                                }`}
                              />
                            </button>
                            <button
                              onClick={() => handleDeleteButton(idx)}
                              className="text-gray-500 hover:text-red-400 transition-colors"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                        <input
                          type="text"
                          value={btn.value || ""}
                          onChange={(e) => handleUpdateButton(idx, { value: e.target.value })}
                          placeholder={meta.placeholder}
                          className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2 py-1.5 text-[11px] text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                    );
                  })}
                  <button
                    onClick={handleAddCustomButton}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-600 py-2 text-xs text-gray-400 hover:border-emerald-500 hover:text-emerald-400 transition-colors"
                  >
                    <Plus size={13} /> Add Custom Button
                  </button>
                </div>
              </Section>

              {/* Location Photo */}
              <Section
                title="Location Photo"
                icon={<ImageIcon size={14} />}
                isOpen={openSection === "photo"}
                onToggle={() => setOpenSection(openSection === "photo" ? null : "photo")}
              >
                <div className="space-y-2">
                  {photoSrc && (
                    <div className="relative">
                      <img src={photoSrc} alt="Location" className="h-32 w-full rounded-lg object-cover" />
                      <button
                        onClick={() => updateWidgetState({ location_photo_url: null })}
                        className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1 text-white hover:bg-black/80 transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                  <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-gray-600 py-2 text-xs text-gray-400 hover:border-emerald-500 hover:text-emerald-400 transition-colors">
                    <Plus size={13} />
                    {uploadingPhoto ? "Uploading..." : photoSrc ? "Replace Photo" : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploadingPhoto}
                      onChange={handlePhotoUpload}
                    />
                  </label>
                </div>
              </Section>
            </>
          )}

          {/* LAYOUT TAB */}
          {activeTab === "layout" && (
            <div className="space-y-4">
              <h2 className="text-center text-sm font-semibold text-white">Layout</h2>
              <p className="text-[11px] text-gray-500 px-1">
                Choose which sections appear on the published widget.
              </p>
              <div className="space-y-2">
                <LayoutToggle label="Description"    checked={style.showDescription !== false}  onChange={(v) => handleStyleChange({ showDescription: v })} />
                <LayoutToggle label="CTA Buttons"    checked={style.showCtaButtons !== false}   onChange={(v) => handleStyleChange({ showCtaButtons: v })} />
                <LayoutToggle label="Contacts"       checked={style.showContacts !== false}     onChange={(v) => handleStyleChange({ showContacts: v })} />
                <LayoutToggle label="Location Photo" checked={style.showPhoto !== false}        onChange={(v) => handleStyleChange({ showPhoto: v })} />
              </div>
              <div>
                <label className="mb-2 block text-xs text-gray-400">Weekly hours list</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: true,  label: "Collapsed" },
                    { value: false, label: "Expanded" },
                  ].map((opt) => (
                    <button
                      key={String(opt.value)}
                      onClick={() => {
                        handleStyleChange({ hoursDefaultCollapsed: opt.value });
                        setPreviewHoursOpen(!opt.value);
                      }}
                      className={`rounded-lg border py-2 text-xs font-medium transition-colors ${
                        (style.hoursDefaultCollapsed !== false) === opt.value
                          ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                          : "border-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <p className="mt-1.5 text-[11px] text-gray-500">
                  Collapsed shows just the status line until a visitor clicks to see the full week.
                </p>
              </div>
            </div>
          )}

          {/* STYLE TAB */}
          {activeTab === "style" && (
            <div className="space-y-5">
              <h2 className="text-center text-sm font-semibold text-white">Style</h2>

              <div>
                <label className="mb-2 block text-xs text-gray-400">Color Scheme</label>
                <div className="grid grid-cols-2 gap-2">
                  {["light", "dark"].map((scheme) => (
                    <button
                      key={scheme}
                      onClick={() => handleStyleChange({ colorScheme: scheme })}
                      className={`rounded-lg border py-2 text-xs font-medium capitalize transition-colors ${
                        (style.colorScheme || "light") === scheme
                          ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                          : "border-gray-700 text-gray-300 hover:border-gray-500"
                      }`}
                    >
                      {scheme}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs text-gray-400">Accent Color</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={style.accentColor || "#10b981"}
                    onChange={(e) => handleStyleChange({ accentColor: e.target.value })}
                    className="h-10 w-16 cursor-pointer rounded border border-gray-600 bg-[#1E1E1E] p-1"
                  />
                  <span className="text-xs text-gray-400 font-mono">
                    {style.accentColor || "#10b981"}
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs text-gray-400">
                  Corner Radius: {style.borderRadius != null ? style.borderRadius : 12}px
                </label>
                <input
                  type="range"
                  min="0"
                  max="24"
                  value={style.borderRadius != null ? style.borderRadius : 12}
                  onChange={(e) => handleStyleChange({ borderRadius: Number(e.target.value) })}
                  className="w-full accent-emerald-500"
                />
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === "settings" && (
            <div className="space-y-5">
              <h2 className="text-center text-sm font-semibold text-white">Settings</h2>

              <div>
                <label className="mb-1.5 block text-xs text-gray-400">Widget Name</label>
                <input
                  type="text"
                  value={widget.name}
                  onChange={(e) => handleLocalChange("name", e.target.value)}
                  onBlur={(e) => handleFieldBlur("name", e.target.value)}
                  className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-gray-400">Timezone</label>
                <select
                  value={widget.timezone || "UTC"}
                  onChange={(e) => updateWidgetState({ timezone: e.target.value })}
                  className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz}>{tz}</option>
                  ))}
                </select>
                <p className="mt-1 text-[11px] text-gray-500">
                  Used to calculate whether you are currently open or closed.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PREVIEW PANEL */}
        <div className="flex-1 overflow-y-auto bg-[#0F0F0F] p-10 flex items-start justify-center">
          <BusinessHoursPreview
            widget={widget}
            hours={hours}
            buttons={buttons}
            style={style}
            photoSrc={photoSrc}
            previewHoursOpen={previewHoursOpen}
            onToggleHours={() => setPreviewHoursOpen((v) => !v)}
          />
        </div>
      </div>
    </div>
  );
}

export default BusinessHoursEditorPage;