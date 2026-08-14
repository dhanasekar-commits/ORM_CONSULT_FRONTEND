import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Pencil,
  Layout,
  Palette,
  Plus,
  MoreHorizontal,
  Search,
  Smartphone,
  Monitor,
  CloudCheck,
  Share2,
  Trash2,
} from "lucide-react";
import { socialIconsApi } from "../api/socialIcons.js";
import { SOCIAL_PLATFORMS, getPlatformMeta } from "./socialIconsData.js";

function SocialIconsEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [widget, setWidget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("icons"); // 'icons' | 'layout' | 'style'
  const [devicePreview, setDevicePreview] = useState("desktop"); // 'desktop' | 'mobile'

  // Icon addition modal (matching Screenshots "Choose Type")
  const [showPlatformPicker, setShowPlatformPicker] = useState(false);
  const [pickerSearch, setPickerSearch] = useState("");
  const [selectedIconIndex, setSelectedIconIndex] = useState(null);

  useEffect(() => {
    loadWidget();
  }, [id]);

  async function loadWidget() {
    setLoading(true);
    try {
      const data = await socialIconsApi.get(id);
      setWidget(data);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load widget. Please check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  async function updateWidgetState(updatedFields) {
    const updatedWidget = { ...widget, ...updatedFields };
    setWidget(updatedWidget);
    try {
      await socialIconsApi.update(id, updatedFields);
    } catch (err) {
      console.error("Auto-save error", err);
    }
  }

  async function handlePublishToggle() {
    setSaving(true);
    try {
      const res = await socialIconsApi.publish(id);
      setWidget(res);
    } catch (err) {
      alert("Failed to change status: " + (err.response?.data?.detail || err.message));
    } finally {
      setSaving(false);
    }
  }

  // Icons operations
  function handleAddIcon(platformId) {
    const platform = getPlatformMeta(platformId);
    const newIcon = {
      platform: platform.id,
      url: platform.defaultUrl,
      tooltip: platform.name,
      sort_order: (widget.icons || []).length,
      target_blank: true,
      nofollow: true,
      enabled: true,
    };
    const newIcons = [...(widget.icons || []), newIcon];
    updateWidgetState({ icons: newIcons });
    setShowPlatformPicker(false);
    setPickerSearch("");
    setSelectedIconIndex(newIcons.length - 1);
  }

  function handleUpdateIcon(index, fields) {
    const newIcons = [...(widget.icons || [])];
    newIcons[index] = { ...newIcons[index], ...fields };
    updateWidgetState({ icons: newIcons });
  }

  function handleDeleteIcon(index) {
    const newIcons = (widget.icons || []).filter((_, i) => i !== index);
    updateWidgetState({ icons: newIcons });
    if (selectedIconIndex === index) setSelectedIconIndex(null);
  }

  // Style / Layout operations
  function handleStyleChange(styleFields) {
    const updatedStyle = { ...(widget.style || {}), ...styleFields };
    setWidget((prev) => ({ ...prev, style: updatedStyle }));
    updateWidgetState({ style: updatedStyle });
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#1E1E1E] text-white">
        <p className="text-sm">Loading Social Icons Editor...</p>
      </div>
    );
  }

  if (!widget) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-[#1E1E1E] text-white p-6">
        <p className="text-sm text-red-400">{error || "Widget not found"}</p>
        <button
          onClick={() => navigate("/dashboard/widgets/social-icons")}
          className="mt-4 rounded-lg bg-gray-700 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Widgets
        </button>
      </div>
    );
  }

  const icons = widget.icons || [];
  const style = widget.style || {};

  const filteredPlatforms = SOCIAL_PLATFORMS.filter((p) =>
    p.name.toLowerCase().includes(pickerSearch.toLowerCase())
  );

  return (
    <div className="flex h-screen flex-col bg-[#121212] text-gray-200 font-sans overflow-hidden">
      {/* TOP HEADER */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-gray-800 bg-[#1E1E1E] px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded bg-emerald-500/10 text-emerald-500 font-bold text-xs">
            <Share2 size={16} />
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
            onClick={() => navigate("/dashboard/widgets/social-icons")}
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
          <button
            onClick={() => setActiveTab("icons")}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
              activeTab === "icons" ? "text-white" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <div
              className={`rounded-xl p-2.5 ${
                activeTab === "icons" ? "bg-gray-800 text-white" : "hover:bg-gray-800/50"
              }`}
            >
              <Pencil size={18} />
            </div>
            Icons
          </button>

          <button
            onClick={() => setActiveTab("layout")}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
              activeTab === "layout" ? "text-white" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <div
              className={`rounded-xl p-2.5 ${
                activeTab === "layout" ? "bg-gray-800 text-white" : "hover:bg-gray-800/50"
              }`}
            >
              <Layout size={18} />
            </div>
            Layout
          </button>

          <button
            onClick={() => setActiveTab("style")}
            className={`flex flex-col items-center gap-1 text-[10px] font-medium transition-colors ${
              activeTab === "style" ? "text-white" : "text-gray-400 hover:text-gray-200"
            }`}
          >
            <div
              className={`rounded-xl p-2.5 ${
                activeTab === "style" ? "bg-gray-800 text-white" : "hover:bg-gray-800/50"
              }`}
            >
              <Palette size={18} />
            </div>
            Style
          </button>
        </aside>

        {/* LEFT CONFIGURATION PANEL */}
        <div className="w-80 shrink-0 border-r border-gray-800 bg-[#252525] p-5 overflow-y-auto relative">
          {/* TAB 1: ICONS PANEL */}
          {activeTab === "icons" && (
            <div>
              <h2 className="text-center text-sm font-semibold text-white mb-4">Icons</h2>

              {/* Added Icons List */}
              <div className="space-y-2 mb-4">
                {icons.map((icon, idx) => {
                  const meta = getPlatformMeta(icon.platform);
                  const IconComp = meta.icon;
                  const isSelected = selectedIconIndex === idx;

                  return (
                    <div key={idx} className="rounded-lg bg-[#2E2E2E] overflow-hidden border border-gray-700/50">
                      <div
                        onClick={() => setSelectedIconIndex(isSelected ? null : idx)}
                        className="flex items-center justify-between p-3 cursor-pointer hover:bg-[#343434] transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: meta.bg }}
                          >
                            <IconComp size={14} />
                          </span>
                          <span className="text-xs font-medium text-white capitalize">{meta.name}</span>
                        </div>

                        <div className="flex items-center gap-2 text-gray-400">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteIcon(idx);
                            }}
                            className="hover:text-red-400 p-1"
                          >
                            <Trash2 size={14} />
                          </button>
                          <MoreHorizontal size={16} />
                        </div>
                      </div>

                      {/* Expandable Icon Field Settings */}
                      {isSelected && (
                        <div className="border-t border-gray-700 p-3 bg-[#1A1A1A] space-y-3 text-xs">
                          <div>
                            <label className="block text-gray-400 mb-1">Target Page URL</label>
                            <input
                              type="text"
                              value={icon.url || ""}
                              onChange={(e) => handleUpdateIcon(idx, { url: e.target.value })}
                              placeholder={meta.defaultUrl}
                              className="w-full rounded bg-[#2A2A2A] border border-gray-700 px-2 py-1.5 text-white focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="block text-gray-400 mb-1">Tooltip / Label</label>
                            <input
                              type="text"
                              value={icon.tooltip || ""}
                              onChange={(e) => handleUpdateIcon(idx, { tooltip: e.target.value })}
                              className="w-full rounded bg-[#2A2A2A] border border-gray-700 px-2 py-1.5 text-white focus:outline-none focus:border-emerald-500"
                            />
                          </div>
                          <div className="flex items-center justify-between">
                            <label className="text-gray-400">Open in new tab</label>
                            <input
                              type="checkbox"
                              checked={icon.target_blank ?? true}
                              onChange={(e) => handleUpdateIcon(idx, { target_blank: e.target.checked })}
                              className="rounded bg-gray-700 text-emerald-500"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Add Icon Button */}
              <button
                onClick={() => setShowPlatformPicker(true)}
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-[#2E2E2E] border border-gray-700 py-3 text-xs font-semibold text-emerald-400 hover:bg-[#383838] transition-colors"
              >
                <Plus size={16} /> Add Icon
              </button>
            </div>
          )}

          {/* TAB 2: LAYOUT PANEL */}
          {activeTab === "layout" && (
            <div>
              <h2 className="text-center text-sm font-semibold text-white mb-4">Layout Settings</h2>
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-400 mb-1.5 font-medium">Layout Direction</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleStyleChange({ layout: "horizontal" })}
                      className={`py-2 rounded border text-center font-medium ${
                        (style.layout || "horizontal") === "horizontal"
                          ? "bg-emerald-600 border-emerald-500 text-white"
                          : "bg-[#2E2E2E] border-gray-700 text-gray-300"
                      }`}
                    >
                      Horizontal
                    </button>
                    <button
                      onClick={() => handleStyleChange({ layout: "vertical" })}
                      className={`py-2 rounded border text-center font-medium ${
                        style.layout === "vertical"
                          ? "bg-emerald-600 border-emerald-500 text-white"
                          : "bg-[#2E2E2E] border-gray-700 text-gray-300"
                      }`}
                    >
                      Vertical
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1.5 font-medium">Alignment</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["left", "center", "right"].map((align) => (
                      <button
                        key={align}
                        onClick={() => handleStyleChange({ alignment: align })}
                        className={`py-2 rounded border text-center font-medium capitalize ${
                          (style.alignment || "center") === align
                            ? "bg-emerald-600 border-emerald-500 text-white"
                            : "bg-[#2E2E2E] border-gray-700 text-gray-300"
                        }`}
                      >
                        {align}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-gray-400 mb-1">
                    <span>Icon Spacing / Gap</span>
                    <span>{style.column_gap ?? 12}px</span>
                  </div>
                  <input
                    type="range"
                    min="4"
                    max="48"
                    value={style.column_gap ?? 12}
                    onChange={(e) => handleStyleChange({ column_gap: parseInt(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: STYLE PANEL */}
          {activeTab === "style" && (
            <div>
              <h2 className="text-center text-sm font-semibold text-white mb-4">Style Customization</h2>
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-gray-400 mb-1.5 font-medium">Icon Shape</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "circle", label: "Circle" },
                      { id: "rounded", label: "Rounded" },
                      { id: "square", label: "Square" },
                    ].map((shape) => (
                      <button
                        key={shape.id}
                        onClick={() => handleStyleChange({ icon_shape: shape.id })}
                        className={`py-2 rounded border text-center font-medium ${
                          (style.icon_shape || "circle") === shape.id
                            ? "bg-emerald-600 border-emerald-500 text-white"
                            : "bg-[#2E2E2E] border-gray-700 text-gray-300"
                        }`}
                      >
                        {shape.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-gray-400 mb-1">
                    <span>Icon Size</span>
                    <span>{style.icon_size ?? 44}px</span>
                  </div>
                  <input
                    type="range"
                    min="24"
                    max="80"
                    value={style.icon_size ?? 44}
                    onChange={(e) => handleStyleChange({ icon_size: parseInt(e.target.value) })}
                    className="w-full accent-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-gray-400 mb-1.5 font-medium">Icon Background Color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={style.background || "#111827"}
                      onChange={(e) => handleStyleChange({ background: e.target.value })}
                      className="h-8 w-12 bg-transparent cursor-pointer rounded border border-gray-700"
                    />
                    <input
                      type="text"
                      value={style.background || "#111827"}
                      onChange={(e) => handleStyleChange({ background: e.target.value })}
                      className="flex-1 rounded bg-[#2E2E2E] border border-gray-700 px-2 py-1.5 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1.5 font-medium">Icon Symbol Color</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="color"
                      value={style.icon_color || "#ffffff"}
                      onChange={(e) => handleStyleChange({ icon_color: e.target.value })}
                      className="h-8 w-12 bg-transparent cursor-pointer rounded border border-gray-700"
                    />
                    <input
                      type="text"
                      value={style.icon_color || "#ffffff"}
                      onChange={(e) => handleStyleChange({ icon_color: e.target.value })}
                      className="flex-1 rounded bg-[#2E2E2E] border border-gray-700 px-2 py-1.5 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-gray-400 mb-1.5 font-medium">Hover Effect</label>
                  <select
                    value={style.hover_animation || "scale"}
                    onChange={(e) => handleStyleChange({ hover_animation: e.target.value })}
                    className="w-full rounded bg-[#2E2E2E] border border-gray-700 px-3 py-2 text-white"
                  >
                    <option value="none">None</option>
                    <option value="scale">Zoom / Scale Up</option>
                    <option value="bounce">Bounce</option>
                    <option value="rotate">Rotate</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CENTER LIVE PREVIEW CANVAS */}
        <main className="flex-1 bg-white relative flex flex-col items-center justify-center p-8 overflow-y-auto">
          {/* Top Right Device Switcher */}
          <div className="absolute top-4 right-4 flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 shadow-xs">
            <button
              onClick={() => setDevicePreview("desktop")}
              className={`rounded p-1.5 transition-colors ${
                devicePreview === "desktop" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Monitor size={16} />
            </button>
            <button
              onClick={() => setDevicePreview("mobile")}
              className={`rounded p-1.5 transition-colors ${
                devicePreview === "mobile" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Smartphone size={16} />
            </button>
          </div>

          {/* Interactive Social Media Icons Rendering Canvas */}
          <div
            className={`transition-all duration-300 ${
              devicePreview === "mobile"
                ? "w-[340px] min-h-[500px] border-[8px] border-gray-800 rounded-[32px] p-6 bg-white shadow-2xl flex items-center justify-center"
                : "w-full max-w-2xl min-h-[250px] flex items-center justify-center p-8"
            }`}
          >
            {icons.length === 0 ? (
              <div className="text-center text-gray-400 text-sm">
                <Share2 size={32} className="mx-auto mb-2 opacity-50" />
                <p>No icons added yet. Click "+ Add Icon" on the left to start.</p>
              </div>
            ) : (
              <div
                className={`flex flex-wrap gap-4 items-center ${
                  style.layout === "vertical" ? "flex-col" : "flex-row"
                }`}
                style={{
                  justifyContent:
                    style.alignment === "left"
                      ? "flex-start"
                      : style.alignment === "right"
                      ? "flex-end"
                      : "center",
                  gap: `${style.column_gap ?? 12}px`,
                }}
              >
                {icons.map((icon, i) => {
                  const meta = getPlatformMeta(icon.platform);
                  const IconComp = meta.icon;
                  const shapeRadius =
                    style.icon_shape === "square"
                      ? "0px"
                      : style.icon_shape === "rounded"
                      ? "12px"
                      : "9999px";
                  const size = style.icon_size ?? 44;

                  return (
                    <a
                      key={i}
                      href={icon.url || meta.defaultUrl}
                      target={icon.target_blank ? "_blank" : "_self"}
                      rel="noopener noreferrer"
                      title={icon.tooltip || meta.name}
                      className="group relative flex items-center justify-center transition-transform hover:scale-110 cursor-pointer"
                      style={{
                        width: `${size}px`,
                        height: `${size}px`,
                        backgroundColor: style.background || meta.bg,
                        color: style.icon_color || "#ffffff",
                        borderRadius: shapeRadius,
                      }}
                    >
                      <IconComp size={Math.round(size * 0.45)} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* "CHOOSE TYPE" MODAL POPUP */}
      {showPlatformPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md rounded-2xl bg-[#2A2A2A] border border-gray-700 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700/60">
              <button
                onClick={() => setShowPlatformPicker(false)}
                className="text-xs font-medium text-emerald-400 hover:underline"
              >
                Cancel
              </button>
              <h2 className="text-sm font-semibold text-white">Choose Type</h2>
              <div className="w-10"></div>
            </div>

            {/* Search filter in modal */}
            <div className="p-4 border-b border-gray-700/40">
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search social platforms..."
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  className="w-full rounded-lg bg-[#1E1E1E] border border-gray-700 pl-8 pr-3 py-1.5 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Grid of Platforms */}
            <div className="p-6 overflow-y-auto grid grid-cols-3 gap-6 text-center">
              {filteredPlatforms.map((platform) => {
                const IconComponent = platform.icon;
                return (
                  <button
                    key={platform.id}
                    onClick={() => handleAddIcon(platform.id)}
                    className="group flex flex-col items-center justify-center gap-2 p-3 rounded-xl hover:bg-[#333333] transition-all"
                  >
                    <div
                      className="flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-md group-hover:scale-105 transition-transform"
                      style={{ backgroundColor: platform.bg }}
                    >
                      <IconComponent size={22} />
                    </div>
                    <span className="text-xs font-medium text-gray-300 group-hover:text-white capitalize">
                      {platform.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default SocialIconsEditorPage;
