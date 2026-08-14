import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Pencil,
  Move,
  Settings as SettingsIcon,
  Palette,
  Phone,
  PhoneCall,
  PhoneOutgoing,
  MessageCircle,
  ChevronRight,
  CloudCheck,
  X,
  Monitor,
  Tablet,
  Smartphone,
} from "lucide-react";
import { clickToCallApi } from "../api/clickToCall.js";

const ICON_MAP = {
  phone: Phone,
  "phone-call": PhoneCall,
  "phone-outgoing": PhoneOutgoing,
  "message-circle": MessageCircle,
};

const ICON_OPTIONS = Object.keys(ICON_MAP);

const PLACEMENTS = [
  "bottom-right",
  "bottom-left",
  "top-right",
  "top-left",
  "center-right",
  "center-left",
  "top-center",
  "bottom-center",
  "custom",
];

const DEVICE_FRAME_WIDTH = { desktop: "100%", tablet: "768px", mobile: "375px" };

const COUNTRY_CODES = [
  { code: "+91", country: "India", flag: "🇮🇳" },
  { code: "+1", country: "USA / Canada", flag: "🇺🇸" },
  { code: "+44", country: "UK", flag: "🇬🇧" },
  { code: "+61", country: "Australia", flag: "🇦🇺" },
  { code: "+971", country: "UAE", flag: "🇦🇪" },
  { code: "+65", country: "Singapore", flag: "🇸🇬" },
  { code: "+49", country: "Germany", flag: "🇩🇪" },
  { code: "+33", country: "France", flag: "🇫🇷" },
  { code: "+81", country: "Japan", flag: "🇯🇵" },
  { code: "+86", country: "China", flag: "🇨🇳" },
  { code: "+55", country: "Brazil", flag: "🇧🇷" },
  { code: "+27", country: "South Africa", flag: "🇿🇦" },
  { code: "+966", country: "Saudi Arabia", flag: "🇸🇦" },
  { code: "+7", country: "Russia", flag: "🇷🇺" },
];

function parsePhoneParts(phoneStr) {
  if (!phoneStr) return { countryCode: "+91", localNumber: "" };
  const str = phoneStr.trim();
  const matched = COUNTRY_CODES.find((c) => str.startsWith(c.code));
  if (matched) {
    return {
      countryCode: matched.code,
      localNumber: str.slice(matched.code.length).trim(),
    };
  }
  if (str.startsWith("+")) {
    const parts = str.split(" ");
    return {
      countryCode: parts[0],
      localNumber: parts.slice(1).join(" "),
    };
  }
  return { countryCode: "+91", localNumber: str };
}

function PhoneInputSection({ rawPhoneNumber, onSavePhone }) {
  const parsed = parsePhoneParts(rawPhoneNumber);
  const [selectedCode, setSelectedCode] = useState(parsed.countryCode);
  const [localNumber, setLocalNumber] = useState(parsed.localNumber);

  useEffect(() => {
    const p = parsePhoneParts(rawPhoneNumber);
    setSelectedCode(p.countryCode);
    setLocalNumber(p.localNumber);
  }, [rawPhoneNumber]);

  function handleCodeChange(e) {
    const newCode = e.target.value;
    setSelectedCode(newCode);
    const full = localNumber.trim() ? `${newCode} ${localNumber.trim()}` : "";
    onSavePhone(full);
  }

  function handleNumberChange(e) {
    setLocalNumber(e.target.value);
  }

  function handleBlur() {
    const full = localNumber.trim() ? `${selectedCode} ${localNumber.trim()}` : "";
    onSavePhone(full);
  }

  return (
    <div className="rounded-lg bg-[#2E2E2E] border border-gray-700/50 p-3 space-y-2">
      <label className="block text-xs font-semibold text-white">Phone Number</label>
      <div className="flex gap-2">
        <select
          value={selectedCode}
          onChange={handleCodeChange}
          className="w-28 shrink-0 rounded border border-gray-600 bg-[#1E1E1E] px-1.5 py-1.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
        >
          {COUNTRY_CODES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.flag} {c.code}
            </option>
          ))}
        </select>
        <input
          type="tel"
          value={localNumber}
          onChange={handleNumberChange}
          onBlur={handleBlur}
          placeholder="94898 22248"
          className="flex-1 rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
        />
      </div>
      <p className="text-[11px] text-gray-400">
        Select country code and enter local number.
      </p>
    </div>
  );
}

function placementToStyle(placement, offsetX, offsetY) {
  const x = Number(offsetX) || 0;
  const y = Number(offsetY) || 0;
  switch (placement) {
    case "bottom-left":
      return { bottom: y, left: x };
    case "top-right":
      return { top: y, right: x };
    case "top-left":
      return { top: y, left: x };
    case "center-right":
      return { top: "50%", right: x, transform: "translateY(-50%)" };
    case "center-left":
      return { top: "50%", left: x, transform: "translateY(-50%)" };
    case "top-center":
      return { top: y, left: "50%", transform: "translateX(-50%)" };
    case "bottom-center":
      return { bottom: y, left: "50%", transform: "translateX(-50%)" };
    case "custom":
    case "bottom-right":
    default:
      return { bottom: y, right: x };
  }
}

// Same cleanup the backend applies before saving (services/click_to_call_service.py
// validate_and_clean_phone) -- strips spaces/dashes/parens so "tel:" links work
// reliably across browsers and OSes.
function cleanPhoneForTel(raw) {
  return (raw || "").replace(/[\s\-().]/g, "");
}

function ClickToCallEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [widget, setWidget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState("content"); // content | position | settings | style
  const [openSection, setOpenSection] = useState("button"); // button | callWindow
  const [positionDevice, setPositionDevice] = useState("desktop"); // desktop | tablet | mobile
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const [previewOpen, setPreviewOpen] = useState(true); // editor-only, purely visual

  useEffect(() => {
    loadWidget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadWidget() {
    setLoading(true);
    try {
      const data = await clickToCallApi.get(id);
      setWidget(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load widget. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  // Same pattern as BusinessHoursEditorPage: optimistic local update, then
  // sync from the server response (the backend shallow-merges each group,
  // so we only ever send the fields that changed).
  async function updateWidgetState(updatedFields) {
    const optimistic = { ...widget, ...updatedFields };
    setWidget(optimistic);
    try {
      const saved = await clickToCallApi.update(id, updatedFields);
      setWidget(saved);
    } catch (err) {
      console.error("Auto-save error", err);
      alert("Failed to save: " + (err.response?.data?.detail || err.message));
    }
  }

  function updateGroup(groupName, fields) {
    const merged = { ...(widget[groupName] || {}), ...fields };
    setWidget((prev) => ({ ...prev, [groupName]: merged }));
    clickToCallApi
      .update(id, { [groupName]: fields })
      .then((saved) => setWidget(saved))
      .catch((err) => {
        console.error("Auto-save error", err);
        alert("Failed to save: " + (err.response?.data?.detail || err.message));
      });
  }

  function updatePosition(device, fields) {
    const mergedDevice = { ...((widget.position || {})[device] || {}), ...fields };
    const mergedPosition = { ...(widget.position || {}), [device]: mergedDevice };
    setWidget((prev) => ({ ...prev, position: mergedPosition }));
    clickToCallApi
      .update(id, { position: { [device]: fields } })
      .then((saved) => setWidget(saved))
      .catch((err) => {
        console.error("Auto-save error", err);
        alert("Failed to save: " + (err.response?.data?.detail || err.message));
      });
  }

  function handleLocalChange(field, value) {
    setWidget((prev) => ({ ...prev, [field]: value }));
  }
  function handleFieldBlur(field, value) {
    updateWidgetState({ [field]: value });
  }

  async function handlePublishToggle() {
    setSaving(true);
    try {
      const res = await clickToCallApi.publish(id);
      setWidget(res);
    } catch (err) {
      alert("Failed to change status: " + (err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1E1E1E] text-white">
        <p className="text-sm">Loading Click to Call Editor...</p>
      </div>
    );
  }

  if (!widget) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#1E1E1E] text-white p-6">
        <p className="text-sm text-red-400">{error || "Widget not found"}</p>
        <button
          onClick={() => navigate("/dashboard/widgets/click-to-call")}
          className="mt-4 rounded-lg bg-gray-700 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Widgets
        </button>
      </div>
    );
  }

  const button = widget.button || {};
  const callWindow = widget.call_window || {};
  const position = widget.position || {};
  const settings = widget.settings || {};
  const style = widget.style || {};
  const devicePosition = position[positionDevice] || { placement: "bottom-right", offsetX: 20, offsetY: 20 };
  const previewPosition = position[previewDevice] || { placement: "bottom-right", offsetX: 20, offsetY: 20 };
  const ButtonIcon = ICON_MAP[button.icon] || Phone;
  const CallWindowIcon = ICON_MAP[callWindow.buttonIcon] || Phone;

  return (
    <div className="flex h-screen flex-col bg-[#121212] text-gray-200 font-sans overflow-hidden">
      {/* TOP HEADER */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-800 bg-[#1E1E1E] px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-emerald-500/10 text-emerald-500">
            <Phone size={16} />
          </div>
          <span className="text-sm font-semibold text-white">{widget.name}</span>
          <span title="Saved" className="text-gray-400">
            <CloudCheck size={16} />
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePublishToggle}
            disabled={saving}
            className="rounded-lg bg-emerald-500 px-5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-600 transition-all disabled:opacity-50"
          >
            {saving ? "..." : widget.status === "published" ? "Published" : "Publish"}
          </button>
          <button
            onClick={() => navigate("/dashboard/widgets/click-to-call")}
            className="rounded-lg border border-gray-700 bg-gray-800 px-4 py-1.5 text-xs font-semibold text-gray-300 hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </header>

      {/* MAIN CONTENT WORKSPACE */}
      <div className="flex flex-1 overflow-hidden">
        {/* FAR LEFT NAVIGATION BAR */}
        <aside className="w-16 shrink-0 border-r border-gray-800 bg-[#1A1A1A] flex flex-col items-center py-4 gap-6">
          {[
            { key: "content", label: "Content", Icon: Pencil },
            { key: "position", label: "Position", Icon: Move },
            { key: "settings", label: "Settings", Icon: SettingsIcon },
            { key: "style", label: "Style", Icon: Palette },
          ].map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
                activeTab === key ? "text-white" : "text-gray-400 hover:text-gray-200"
              }`}
            >
              <div className={`rounded-xl p-2.5 ${activeTab === key ? "bg-gray-800 text-white" : "hover:bg-gray-800/50"}`}>
                <Icon size={18} />
              </div>
              {label}
            </button>
          ))}
        </aside>

        {/* LEFT CONFIGURATION PANEL */}
        <div className="w-96 shrink-0 border-r border-gray-800 bg-[#252525] p-5 overflow-y-auto">
          {activeTab === "content" && (
            <div className="space-y-3">
              <PhoneInputSection
                rawPhoneNumber={widget.phone_number || ""}
                onSavePhone={(fullPhone) => updateWidgetState({ phone_number: fullPhone })}
              />

              {/* --- BUTTON --- */}
              <Section
                title="Button"
                isOpen={openSection === "button"}
                onToggle={() => setOpenSection(openSection === "button" ? null : "button")}
              >
                <div className="space-y-3">
                  <ToggleRow
                    label="Show Button Icon"
                    checked={button.showIcon !== false}
                    onChange={(v) => updateGroup("button", { showIcon: v })}
                  />

                  {button.showIcon !== false && (
                    <div>
                      <label className="mb-1 block text-[11px] text-gray-400">Icon</label>
                      <div className="grid grid-cols-4 gap-1.5">
                        {ICON_OPTIONS.map((key) => {
                          const Ico = ICON_MAP[key];
                          return (
                            <button
                              key={key}
                              onClick={() => updateGroup("button", { icon: key })}
                              className={`flex items-center justify-center rounded border py-2 ${
                                button.icon === key ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-gray-600 text-gray-300"
                              }`}
                            >
                              <Ico size={15} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="mb-1 block text-[11px] text-gray-400">Button Text</label>
                    <input
                      type="text"
                      value={widget.button?.text ?? ""}
                      onChange={(e) => setWidget((prev) => ({ ...prev, button: { ...(prev.button || {}), text: e.target.value } }))}
                      onBlur={(e) => updateGroup("button", { text: e.target.value })}
                      placeholder="Call Us"
                      className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-sm text-white placeholder-gray-500 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                </div>
              </Section>

              {/* --- CALL WINDOW --- */}
              <Section
                title="Call Window"
                isOpen={openSection === "callWindow"}
                onToggle={() => setOpenSection(openSection === "callWindow" ? null : "callWindow")}
              >
                <div className="space-y-3">
                  <TextField label="Title" value={callWindow.title} onChange={(v) => updateGroup("call_window", { title: v })} placeholder="Call Us Now" />
                  <div>
                    <label className="mb-1 block text-[11px] text-gray-400">Description</label>
                    <textarea
                      rows={2}
                      value={callWindow.description || ""}
                      onChange={(e) => updateGroup("call_window", { description: e.target.value })}
                      className="w-full resize-none rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] text-gray-400">Phone Number (from Content)</label>
                    <input
                      type="text"
                      readOnly
                      value={widget.phone_number || "Not set yet"}
                      className="w-full rounded border border-gray-700 bg-[#1A1A1A] px-2.5 py-1.5 text-xs text-gray-400"
                    />
                  </div>

                  <TextField label="Call Button Text" value={callWindow.buttonText} onChange={(v) => updateGroup("call_window", { buttonText: v })} placeholder="Call Now" />

                  <div>
                    <label className="mb-1 block text-[11px] text-gray-400">Call Button Icon</label>
                    <div className="grid grid-cols-4 gap-1.5">
                      {ICON_OPTIONS.map((key) => {
                        const Ico = ICON_MAP[key];
                        return (
                          <button
                            key={key}
                            onClick={() => updateGroup("call_window", { buttonIcon: key })}
                            className={`flex items-center justify-center rounded border py-2 ${
                              callWindow.buttonIcon === key ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-gray-600 text-gray-300"
                            }`}
                          >
                            <Ico size={15} />
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <ColorField label="Background" value={callWindow.backgroundColor} onChange={(v) => updateGroup("call_window", { backgroundColor: v })} />
                    <ColorField label="Text Color" value={callWindow.textColor} onChange={(v) => updateGroup("call_window", { textColor: v })} />
                    <ColorField label="Button Color" value={callWindow.buttonColor} onChange={(v) => updateGroup("call_window", { buttonColor: v })} />
                    <ColorField label="Button Text" value={callWindow.buttonTextColor} onChange={(v) => updateGroup("call_window", { buttonTextColor: v })} />
                  </div>

                  <SliderField label="Border Radius" value={callWindow.borderRadius ?? 16} min={0} max={32} onChange={(v) => updateGroup("call_window", { borderRadius: v })} />

                  <label className="flex items-center justify-between text-xs text-gray-300">
                    Shadow
                    <input type="checkbox" checked={callWindow.shadow !== false} onChange={(e) => updateGroup("call_window", { shadow: e.target.checked })} />
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <NumberField label="Width (px)" value={callWindow.width ?? 320} onChange={(v) => updateGroup("call_window", { width: v })} />
                    <NumberField label="Padding (px)" value={callWindow.padding ?? 24} onChange={(v) => updateGroup("call_window", { padding: v })} />
                  </div>
                </div>
              </Section>
            </div>
          )}

          {/* ============ POSITION TAB ============ */}
          {activeTab === "position" && (
            <div className="space-y-5">
              <h2 className="text-center text-sm font-semibold text-white mb-2">Position</h2>

              <div className="flex items-center rounded-lg border border-gray-700 bg-[#1E1E1E] p-1">
                {[
                  { key: "desktop", Icon: Monitor },
                  { key: "tablet", Icon: Tablet },
                  { key: "mobile", Icon: Smartphone },
                ].map(({ key, Icon }) => (
                  <button
                    key={key}
                    onClick={() => setPositionDevice(key)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded py-1.5 text-xs font-medium capitalize ${
                      positionDevice === key ? "bg-gray-700 text-white" : "text-gray-400 hover:text-gray-200"
                    }`}
                  >
                    <Icon size={13} /> {key}
                  </button>
                ))}
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-gray-400">Placement</label>
                <select
                  value={devicePosition.placement || "bottom-right"}
                  onChange={(e) => updatePosition(positionDevice, { placement: e.target.value })}
                  className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white"
                >
                  {PLACEMENTS.map((p) => (
                    <option key={p} value={p}>
                      {p
                        .split("-")
                        .map((w) => w[0].toUpperCase() + w.slice(1))
                        .join(" ")}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <NumberField
                  label="Horizontal Offset (px)"
                  value={devicePosition.offsetX ?? 20}
                  onChange={(v) => updatePosition(positionDevice, { offsetX: v })}
                />
                <NumberField
                  label="Vertical Offset (px)"
                  value={devicePosition.offsetY ?? 20}
                  onChange={(v) => updatePosition(positionDevice, { offsetY: v })}
                />
              </div>

              <p className="text-[11px] text-gray-500">
                Set placement and spacing separately for desktop, tablet, and mobile visitors.
              </p>
            </div>
          )}

          {/* ============ SETTINGS TAB ============ */}
          {activeTab === "settings" && (
            <div className="space-y-5">
              <h2 className="text-center text-sm font-semibold text-white mb-2">Settings</h2>

              <div>
                <label className="mb-1.5 block text-xs text-gray-400">Phone Behavior</label>
                <select
                  value={settings.phoneBehavior || "dialer"}
                  onChange={(e) => updateGroup("settings", { phoneBehavior: e.target.value })}
                  className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="dialer">Open phone dialer (tel:)</option>
                </select>
              </div>

              <SegmentedField
                label="Target Behavior"
                value={settings.targetBehavior || "same-tab"}
                options={[{ value: "same-tab", label: "Same Tab" }, { value: "new-tab", label: "New Tab" }]}
                onChange={(v) => updateGroup("settings", { targetBehavior: v })}
              />

              <div>
                <label className="mb-1.5 block text-xs text-gray-400">Display</label>
                <div className="space-y-1.5">
                  <ToggleRow label="Show on Desktop" checked={settings.showOnDesktop !== false} onChange={(v) => updateGroup("settings", { showOnDesktop: v })} />
                  <ToggleRow label="Show on Tablet" checked={settings.showOnTablet !== false} onChange={(v) => updateGroup("settings", { showOnTablet: v })} />
                  <ToggleRow label="Show on Mobile" checked={settings.showOnMobile !== false} onChange={(v) => updateGroup("settings", { showOnMobile: v })} />
                </div>
              </div>

              <ToggleRow label="Enable Animation" checked={settings.enableAnimation !== false} onChange={(v) => updateGroup("settings", { enableAnimation: v })} />
              <NumberField label="Delay Before Showing (seconds)" value={settings.delaySeconds ?? 0} onChange={(v) => updateGroup("settings", { delaySeconds: v })} />
              <ToggleRow label="Auto-Open Call Window" checked={!!settings.autoOpenCallWindow} onChange={(v) => updateGroup("settings", { autoOpenCallWindow: v })} />
              <ToggleRow label="Show Close Button" checked={settings.showCloseButton !== false} onChange={(v) => updateGroup("settings", { showCloseButton: v })} />

              <TextField label="ARIA Label" value={settings.ariaLabel} onChange={(v) => updateGroup("settings", { ariaLabel: v })} placeholder="Call us" />
              <TextField label="Tooltip" value={settings.tooltip} onChange={(v) => updateGroup("settings", { tooltip: v })} placeholder="Optional tooltip text" />

              <div>
                <label className="mb-1.5 block text-xs text-gray-400">Analytics</label>
                <div className="space-y-1.5">
                  <ToggleRow label="Track Widget Clicks" checked={settings.trackClicks !== false} onChange={(v) => updateGroup("settings", { trackClicks: v })} />
                  <ToggleRow label="Track Call Button Clicks" checked={settings.trackCallButtonClicks !== false} onChange={(v) => updateGroup("settings", { trackCallButtonClicks: v })} />
                </div>
              </div>
            </div>
          )}

          {/* ============ STYLE TAB ============ */}
          {activeTab === "style" && (
            <div className="space-y-5">
              <h2 className="text-center text-sm font-semibold text-white mb-2">Style</h2>

              <SegmentedField
                label="Theme"
                value={style.theme || "auto"}
                options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }, { value: "auto", label: "Auto" }]}
                onChange={(v) => updateGroup("style", { theme: v })}
              />

              <SegmentedField
                label="Floating Button Shape"
                value={style.floatingShape || "pill"}
                options={[{ value: "pill", label: "Pill (text + icon)" }, { value: "circle", label: "Circle (icon only)" }]}
                onChange={(v) => updateGroup("style", { floatingShape: v })}
              />

              <div>
                <label className="mb-1.5 block text-xs text-gray-400">Custom CSS</label>
                <textarea
                  rows={6}
                  defaultValue={style.customCss || ""}
                  onBlur={(e) => updateGroup("style", { customCss: e.target.value })}
                  placeholder=".ctc-button { }"
                  className="w-full resize-none rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 font-mono text-xs text-white"
                />
                <p className="mt-1 text-[11px] text-gray-500">
                  Applied on top of the styles above for both this preview and the published embed.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT PREVIEW PANEL */}
        <div className="flex flex-1 flex-col overflow-hidden bg-[#0F0F0F]">
          <div className="flex items-center justify-center gap-2 border-b border-gray-800 bg-[#1A1A1A] py-2">
            {[
              { key: "desktop", Icon: Monitor },
              { key: "tablet", Icon: Tablet },
              { key: "mobile", Icon: Smartphone },
            ].map(({ key, Icon }) => (
              <button
                key={key}
                onClick={() => setPreviewDevice(key)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium capitalize ${
                  previewDevice === key ? "bg-gray-700 text-white" : "text-gray-400 hover:text-gray-200"
                }`}
              >
                <Icon size={13} /> {key}
              </button>
            ))}
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto p-8">
            <style>{style.customCss || ""}</style>
            <div
              className="relative overflow-hidden rounded-2xl border border-gray-800 bg-white shadow-2xl transition-all"
              style={{ width: DEVICE_FRAME_WIDTH[previewDevice], height: "600px", maxWidth: "100%" }}
            >
              <div className="p-6 text-sm text-gray-300">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Preview of your website</p>
              </div>

              {/* Floating button */}
              {!previewOpen && (
                <button
                  onClick={() => setPreviewOpen(true)}
                  className={`absolute flex items-center gap-2 shadow-lg transition-transform hover:scale-105 ${
                    style.floatingShape === "circle" ? "h-14 w-14 justify-center rounded-full" : ""
                  }`}
                  style={{
                    ...placementToStyle(previewPosition.placement, previewPosition.offsetX, previewPosition.offsetY),
                    backgroundColor: button.backgroundColor || "#16a34a",
                    color: button.textColor || "#ffffff",
                    borderRadius: style.floatingShape === "circle" ? 9999 : (button.borderRadius ?? 12),
                    fontSize: button.fontSize ?? 14,
                    fontWeight: button.fontWeight ?? 600,
                    padding: style.floatingShape === "circle" ? 0 : "12px 20px",
                    width: button.width === "full" && style.floatingShape !== "circle" ? "calc(100% - 40px)" : undefined,
                  }}
                >
                  {button.showIcon !== false && button.iconPosition !== "right" && (
                    <ButtonIcon size={16} style={{ color: button.iconColor || "#ffffff" }} />
                  )}
                  {style.floatingShape !== "circle" && <span>{button.text || "Call Us Now"}</span>}
                  {button.showIcon !== false && button.iconPosition === "right" && style.floatingShape !== "circle" && (
                    <ButtonIcon size={16} style={{ color: button.iconColor || "#ffffff" }} />
                  )}
                </button>
              )}

              {/* Call window */}
              {previewOpen && (
                <div
                  className="absolute flex flex-col gap-3"
                  style={{
                    ...placementToStyle(previewPosition.placement, previewPosition.offsetX, previewPosition.offsetY),
                    width: callWindow.width ?? 320,
                    padding: callWindow.padding ?? 24,
                    backgroundColor: callWindow.backgroundColor || "#111827",
                    color: callWindow.textColor || "#ffffff",
                    borderRadius: callWindow.borderRadius ?? 16,
                    boxShadow: callWindow.shadow !== false ? "0 20px 40px rgba(0,0,0,0.35)" : "none",
                  }}
                >
                  <p className="text-center text-sm font-bold">{callWindow.title || "Call Us Now"}</p>
                  {callWindow.description && <p className="text-center text-xs opacity-80">{callWindow.description}</p>}

                  <a
                    href={widget.phone_number ? `tel:${cleanPhoneForTel(widget.phone_number)}` : undefined}
                    target={settings.targetBehavior === "new-tab" ? "_blank" : undefined}
                    rel={settings.targetBehavior === "new-tab" ? "noopener" : undefined}
                    className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold no-underline ${
                      widget.phone_number ? "cursor-pointer" : "cursor-not-allowed opacity-70"
                    }`}
                    style={{ backgroundColor: "transparent", color: button.backgroundColor || "#22c55e" }}
                    onClick={(e) => {
                      if (!widget.phone_number) e.preventDefault();
                    }}
                  >
                    <Phone size={14} /> {widget.phone_number || "Add a phone number"}
                  </a>

                  <a
                    href={widget.phone_number ? `tel:${cleanPhoneForTel(widget.phone_number)}` : undefined}
                    target={settings.targetBehavior === "new-tab" ? "_blank" : undefined}
                    rel={settings.targetBehavior === "new-tab" ? "noopener" : undefined}
                    className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-semibold no-underline ${
                      widget.phone_number ? "cursor-pointer" : "cursor-not-allowed opacity-70"
                    }`}
                    style={{ backgroundColor: callWindow.buttonColor || "#16a34a", color: callWindow.buttonTextColor || "#ffffff" }}
                    onClick={(e) => {
                      if (!widget.phone_number) e.preventDefault();
                    }}
                  >
                    <CallWindowIcon size={14} /> {callWindow.buttonText || "Call Now"}
                  </a>

                  {!widget.phone_number && (
                    <p className="text-center text-[11px] text-amber-400">
                      Add a phone number in the Content tab to enable calling.
                    </p>
                  )}

                  {settings.showCloseButton !== false && (
                    <button
                      onClick={() => setPreviewOpen(false)}
                      className="absolute -bottom-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-emerald-400 shadow-lg hover:bg-black/90"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, isOpen, onToggle, children }) {
  return (
    <div className="rounded-lg border border-gray-700/50 bg-[#282828] overflow-hidden">
      <button onClick={onToggle} className="flex w-full items-center justify-between p-3 text-left hover:bg-[#2E2E2E]">
        <span className="text-xs font-semibold text-white">{title}</span>
        <ChevronRight size={14} className={`text-gray-400 transition-transform ${isOpen ? "rotate-90" : ""}`} />
      </button>
      {isOpen && <div className="border-t border-gray-700/50 p-3">{children}</div>}
    </div>
  );
}

function TextField({ label, value, onChange, placeholder }) {
  const [local, setLocal] = useState(value || "");
  useEffect(() => setLocal(value || ""), [value]);
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">{label}</label>
      <input
        type="text"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        onBlur={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white"
      />
    </div>
  );
}

function ColorField({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">{label}</label>
      <input
        type="color"
        value={value || "#16a34a"}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-full cursor-pointer rounded border border-gray-600 bg-[#1E1E1E]"
      />
    </div>
  );
}

function NumberField({ label, value, onChange }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full rounded border border-gray-600 bg-[#1E1E1E] px-2.5 py-1.5 text-xs text-white"
      />
    </div>
  );
}

function SliderField({ label, value, min, max, onChange }) {
  return (
    <div>
      <label className="mb-1 block text-[11px] text-gray-400">
        {label}: {value}px
      </label>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </div>
  );
}

function SegmentedField({ label, value, options, onChange }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs text-gray-400">{label}</label>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className={`rounded-lg border py-1.5 text-xs font-medium ${
              value === opt.value ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-gray-700 text-gray-300 hover:border-gray-500"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ToggleRow({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between rounded-lg bg-[#2E2E2E] border border-gray-700/50 px-3 py-2.5 text-xs text-gray-200">
      {label}
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export default ClickToCallEditorPage;