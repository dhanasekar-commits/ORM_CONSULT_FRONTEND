import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Palette,
  LayoutGrid,
  Settings as SettingsIcon,
  X,
  Save,
  ArrowLeft,
  Monitor,
  Smartphone,
  Info,
  Cookie,
  Code
} from "lucide-react";
import { cookieConsentApi } from "../api/cookieConsent";

const DEVICE_FRAME_WIDTH = {
  desktop: "100%",
  mobile: "375px",
};

const TEMPLATES = [
  { 
    id: "bottom_banner", label: "Bottom Banner", desc: "Full-width banner fixed at bottom",
    config: {
      content: { complianceType: "notify", message: "We use cookies to improve your experience on our site.", learnMoreText: "Learn More", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "Got it!", declineButtonText: "Decline", iconEnabled: true },
      layout: { position: "bottom", alignment: "left", padding: "normal" },
      appearance: { backgroundColor: "#ffffff", textColor: "#1f2937", buttonBgColor: "#059669", buttonTextColor: "#ffffff", declineButtonBgColor: "transparent", declineButtonTextColor: "#1f2937", linkColor: "#059669", borderColor: "#e5e7eb", fontFamily: "system-ui, sans-serif", borderRadius: 8 }
    }
  },
  { 
    id: "top_banner", label: "Top Banner", desc: "Full-width banner fixed at top",
    config: {
      content: { complianceType: "notify", message: "This website uses cookies to ensure you get the best experience.", learnMoreText: "Privacy Policy", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "Accept", declineButtonText: "Decline", iconEnabled: false },
      layout: { position: "top", alignment: "center", padding: "normal" },
      appearance: { backgroundColor: "#1f2937", textColor: "#ffffff", buttonBgColor: "#059669", buttonTextColor: "#ffffff", declineButtonBgColor: "transparent", declineButtonTextColor: "#ffffff", linkColor: "#34d399", borderColor: "#374151", fontFamily: "system-ui, sans-serif", borderRadius: 0 }
    }
  },
  { 
    id: "left_floating", label: "Left Floating Box", desc: "Floating card on bottom-left",
    config: {
      content: { complianceType: "notify", message: "We value your privacy. We use cookies to enhance your browsing experience.", learnMoreText: "Read Policy", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "Accept All", declineButtonText: "Decline", iconEnabled: true },
      layout: { position: "bottom-left", alignment: "left", padding: "normal" },
      appearance: { backgroundColor: "#ffffff", textColor: "#1f2937", buttonBgColor: "#059669", buttonTextColor: "#ffffff", declineButtonBgColor: "transparent", declineButtonTextColor: "#1f2937", linkColor: "#059669", borderColor: "#e5e7eb", fontFamily: "system-ui, sans-serif", borderRadius: 12 }
    }
  },
  { 
    id: "right_floating", label: "Right Floating Box", desc: "Floating card on bottom-right",
    config: {
      content: { complianceType: "notify", message: "We use cookies for analytics and personalization.", learnMoreText: "Learn More", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "Okay", declineButtonText: "Decline", iconEnabled: true },
      layout: { position: "bottom-right", alignment: "left", padding: "normal" },
      appearance: { backgroundColor: "#ffffff", textColor: "#1f2937", buttonBgColor: "#059669", buttonTextColor: "#ffffff", declineButtonBgColor: "transparent", declineButtonTextColor: "#1f2937", linkColor: "#059669", borderColor: "#e5e7eb", fontFamily: "system-ui, sans-serif", borderRadius: 12 }
    }
  },
  { 
    id: "center_modal", label: "Center Modal", desc: "Centered modal overlay",
    config: {
      content: { complianceType: "opt_in", message: "We use cookies to analyze site traffic and improve your experience. Do you accept our use of cookies?", learnMoreText: "Privacy Policy", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "Accept Cookies", declineButtonText: "Decline", iconEnabled: true },
      layout: { position: "center", alignment: "center", padding: "relaxed" },
      appearance: { backgroundColor: "#ffffff", textColor: "#1f2937", buttonBgColor: "#059669", buttonTextColor: "#ffffff", declineButtonBgColor: "transparent", declineButtonTextColor: "#1f2937", linkColor: "#059669", borderColor: "#e5e7eb", fontFamily: "system-ui, sans-serif", borderRadius: 16 }
    }
  },
  { 
    id: "minimal_banner", label: "Minimal Banner", desc: "Compact bottom banner",
    config: {
      content: { complianceType: "notify", message: "We use cookies.", learnMoreText: "Details", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "OK", declineButtonText: "Decline", iconEnabled: false },
      layout: { position: "bottom", alignment: "left", padding: "compact" },
      appearance: { backgroundColor: "#f9fafb", textColor: "#4b5563", buttonBgColor: "#374151", buttonTextColor: "#ffffff", declineButtonBgColor: "transparent", declineButtonTextColor: "#4b5563", linkColor: "#111827", borderColor: "#e5e7eb", fontFamily: "system-ui, sans-serif", borderRadius: 4 }
    }
  },
  { 
    id: "privacy_notice", label: "Privacy Notice", desc: "Detailed left floating notice",
    config: {
      content: { complianceType: "opt_in", message: "Our website uses cookies and similar technologies to provide you with the best user experience.", learnMoreText: "Cookie Policy", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "Allow All", declineButtonText: "Essential Only", iconEnabled: true },
      layout: { position: "bottom-left", alignment: "left", padding: "relaxed" },
      appearance: { backgroundColor: "#111827", textColor: "#f3f4f6", buttonBgColor: "#059669", buttonTextColor: "#ffffff", declineButtonBgColor: "transparent", declineButtonTextColor: "#f3f4f6", linkColor: "#34d399", borderColor: "#374151", fontFamily: "system-ui, sans-serif", borderRadius: 8 }
    }
  },
  { 
    id: "opt_in", label: "Opt-In Consent", desc: "Right floating box with opt-in",
    config: {
      content: { complianceType: "opt_in", message: "Before you continue, please let us know if you accept our cookies.", learnMoreText: "Read More", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "I Accept", declineButtonText: "I Decline", iconEnabled: true },
      layout: { position: "bottom-right", alignment: "left", padding: "normal" },
      appearance: { backgroundColor: "#ffffff", textColor: "#1f2937", buttonBgColor: "#059669", buttonTextColor: "#ffffff", declineButtonBgColor: "#f3f4f6", declineButtonTextColor: "#1f2937", linkColor: "#059669", borderColor: "#e5e7eb", fontFamily: "system-ui, sans-serif", borderRadius: 12 }
    }
  },
  { 
    id: "simple_notice", label: "Simple Cookie Notice", desc: "Centered basic text banner",
    config: {
      content: { complianceType: "notify", message: "This site uses cookies.", learnMoreText: "Learn More", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "Got It", declineButtonText: "Decline", iconEnabled: false },
      layout: { position: "bottom", alignment: "center", padding: "compact" },
      appearance: { backgroundColor: "#059669", textColor: "#ffffff", buttonBgColor: "#ffffff", buttonTextColor: "#059669", declineButtonBgColor: "transparent", declineButtonTextColor: "#ffffff", linkColor: "#d1fae5", borderColor: "#047857", fontFamily: "system-ui, sans-serif", borderRadius: 4 }
    }
  },
  { 
    id: "compact_banner", label: "Compact Cookie Banner", desc: "Slim top bar",
    config: {
      content: { complianceType: "notify", message: "By continuing to use this site, you accept our use of cookies.", learnMoreText: "Policy", learnMoreUrl: "/privacy", showConfirmButton: true, buttonText: "Agree", declineButtonText: "Decline", iconEnabled: true },
      layout: { position: "top", alignment: "left", padding: "compact" },
      appearance: { backgroundColor: "#ffffff", textColor: "#1f2937", buttonBgColor: "#111827", buttonTextColor: "#ffffff", declineButtonBgColor: "transparent", declineButtonTextColor: "#1f2937", linkColor: "#059669", borderColor: "#e5e7eb", fontFamily: "system-ui, sans-serif", borderRadius: 0 }
    }
  }
];

export default function CookieConsentEditorPage() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [widget, setWidget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState("content");
  const [deviceView, setDeviceView] = useState("desktop");
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  const [templateKey, setTemplateKey] = useState("bottom_banner");
  
  const [content, setContent] = useState(TEMPLATES[0].config.content);
  const [layout, setLayout] = useState(TEMPLATES[0].config.layout);
  const [appearance, setAppearance] = useState(TEMPLATES[0].config.appearance);
  
  useEffect(() => {
    fetchWidget();
  }, [id]);

  const fetchWidget = async () => {
    try {
      setLoading(true);
      const data = await cookieConsentApi.get(id);
      setWidget(data);
      if (data.template_key) setTemplateKey(data.template_key);
      if (data.content && Object.keys(data.content).length > 0) setContent(data.content);
      if (data.layout && Object.keys(data.layout).length > 0) setLayout(data.layout);
      if (data.appearance && Object.keys(data.appearance).length > 0) setAppearance(data.appearance);
      
      // If it's a completely new widget without config, show templates
      if (!data.content || Object.keys(data.content).length === 0) {
        setShowTemplateModal(true);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to load widget configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (silent = false) => {
    try {
      if (!silent) setSaving(true);
      const payload = {
        name: widget.name,
        template_key: templateKey,
        content,
        layout,
        appearance,
      };
      const updated = await cookieConsentApi.update(id, payload);
      setWidget(updated);
      if (!silent) alert("Widget saved successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to save widget configuration");
    } finally {
      if (!silent) setSaving(false);
    }
  };

  const applyTemplate = (tKey) => {
    const tpl = TEMPLATES.find((t) => t.id === tKey);
    if (tpl) {
      setTemplateKey(tKey);
      setContent({ ...tpl.config.content });
      setLayout({ ...tpl.config.layout });
      setAppearance({ ...tpl.config.appearance });
    }
    setShowTemplateModal(false);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  // Generate CSS based on configuration (matching public embed)
  const getContainerStyles = () => {
    const s = {
      position: 'absolute',
      backgroundColor: appearance.backgroundColor,
      borderColor: appearance.borderColor,
      fontFamily: appearance.fontFamily,
      color: appearance.textColor,
      borderRadius: layout.position.includes('floating') || layout.position === 'center' ? `${appearance.borderRadius}px` : '0px',
      borderWidth: '0px',
      borderStyle: 'solid',
      zIndex: 50,
      padding: layout.padding === 'compact' ? '12px 16px' : layout.padding === 'relaxed' ? '24px 32px' : '16px 24px',
      boxSizing: 'border-box'
    };

    if (layout.position === "bottom") {
      s.bottom = 0; s.left = 0; s.right = 0; s.borderTopWidth = '1px';
    } else if (layout.position === "top") {
      s.top = 0; s.left = 0; s.right = 0; s.borderBottomWidth = '1px';
    } else if (layout.position === "bottom-left") {
      s.bottom = '20px'; s.left = '20px'; s.maxWidth = '400px'; s.borderWidth = '1px'; s.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.1)';
    } else if (layout.position === "bottom-right") {
      s.bottom = '20px'; s.right = '20px'; s.maxWidth = '400px'; s.borderWidth = '1px'; s.boxShadow = '0 10px 25px -5px rgba(0,0,0,0.1)';
    } else if (layout.position === "center") {
      s.top = '50%'; s.left = '50%'; s.transform = 'translate(-50%, -50%)'; s.maxWidth = '450px'; s.width = '90%'; s.borderWidth = '1px'; s.boxShadow = '0 25px 50px -12px rgba(0,0,0,0.25)';
    }

    if (deviceView === "mobile") {
      if (layout.position.includes("floating")) {
        s.bottom = 0; s.left = 0; s.right = 0; s.maxWidth = '100%'; s.borderRadius = '0'; s.borderWidth = '1px 0 0 0'; s.boxShadow = '0 -4px 10px rgba(0,0,0,0.05)';
      }
    }

    return s;
  };

  const getInnerClasses = () => {
    let classes = "flex gap-4 mx-auto w-full max-w-6xl";
    if (layout.position === "center" || layout.position.includes("floating") || deviceView === "mobile") {
      classes += " flex-col";
    } else {
      classes += " flex-row items-center justify-between";
    }
    
    if (layout.alignment === "center" || (deviceView === "mobile")) {
      classes += " text-center";
    }
    
    return classes;
  };

  const getActionClasses = () => {
    let classes = "flex gap-3 shrink-0";
    if (layout.alignment === "center" || layout.position === "center" || deviceView === "mobile") {
      classes += " justify-center mt-2";
    } else {
      classes += " items-center";
    }
    return classes;
  };

  return (
    <div className="flex h-screen flex-col bg-white">
      {/* Top Header */}
      <header className="flex h-16 shrink-0 items-center justify-between border-b border-gray-200 px-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate("/dashboard/widgets/cookie-consent")}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-gray-900">{widget?.name}</h1>
            <span className="text-xs text-gray-500">Cookie Consent Widget</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowTemplateModal(true)}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 border border-gray-200"
          >
            Templates
          </button>
          <button
            onClick={() => setShowInstallModal(true)}
            className="flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            <Code className="h-4 w-4" />
            Install
          </button>
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar (Config) */}
        <div className="w-[400px] shrink-0 border-r border-gray-200 bg-white flex flex-col">
          <div className="flex border-b border-gray-200 p-2 gap-1">
            {[
              { id: "content", label: "Content", icon: LayoutGrid },
              { id: "layout", label: "Layout", icon: LayoutGrid },
              { id: "appearance", label: "Appearance", icon: Palette },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  activeTab === t.id
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {activeTab === "content" && (
              <div className="space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Compliance Type</label>
                  <select
                    value={content.complianceType}
                    onChange={(e) => setContent({ ...content, complianceType: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="notify">Just notify users (Accept only)</option>
                    <option value="opt_in">Ask to opt-in (Accept & Decline)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Message</label>
                  <textarea
                    value={content.message}
                    onChange={(e) => setContent({ ...content, message: e.target.value })}
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <h4 className="font-medium text-gray-900">Privacy Policy Link</h4>
                  <div>
                    <label className="mb-1 block text-xs text-gray-600">Link Text</label>
                    <input
                      type="text"
                      value={content.learnMoreText}
                      onChange={(e) => setContent({ ...content, learnMoreText: e.target.value })}
                      className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-gray-600">URL</label>
                    <input
                      type="url"
                      value={content.learnMoreUrl}
                      onChange={(e) => setContent({ ...content, learnMoreUrl: e.target.value })}
                      className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">Buttons</h4>
                  </div>
                  
                  <div className="flex items-center justify-between py-2 border-b border-gray-200 mb-2">
                    <span className="text-sm font-medium text-gray-700">Show Confirmation Button</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={content.showConfirmButton !== false}
                        onChange={(e) => setContent({ ...content, showConfirmButton: e.target.checked })}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>

                  {content.showConfirmButton !== false && (
                    <div>
                      <label className="mb-1 block text-xs text-gray-600">Confirmation Button Text</label>
                      <input
                        type="text"
                        value={content.buttonText}
                        onChange={(e) => setContent({ ...content, buttonText: e.target.value })}
                        className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  )}
                  {content.complianceType === "opt_in" && (
                    <div>
                      <label className="mb-1 block text-xs text-gray-600">Decline Button Text</label>
                      <input
                        type="text"
                        value={content.declineButtonText}
                        onChange={(e) => setContent({ ...content, declineButtonText: e.target.value })}
                        className="w-full rounded-md border border-gray-300 p-2 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                  )}
                </div>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={content.iconEnabled}
                    onChange={(e) => setContent({ ...content, iconEnabled: e.target.checked })}
                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-sm font-medium text-gray-700">Show Cookie Icon</span>
                </label>
              </div>
            )}

            {activeTab === "layout" && (
              <div className="space-y-6">
                <div>
                  <label className="mb-3 block text-sm font-medium text-gray-700">Position</label>
                  <div className="grid grid-cols-2 gap-4">
                    {/* Top Banner */}
                    <div
                      onClick={() => setLayout({ ...layout, position: "top" })}
                      className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col items-center gap-3 group ${
                        layout.position === "top" ? "border-emerald-500 bg-emerald-50/50" : "border-gray-200 hover:border-emerald-300 bg-white"
                      }`}
                    >
                      <div className="w-full aspect-[4/3] rounded-lg bg-gray-100 border border-gray-200 relative overflow-hidden flex flex-col shadow-sm">
                        <div className="h-4 bg-gray-200 border-b border-gray-300 flex items-center gap-1 px-2 shrink-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        </div>
                        <div className={`h-1/3 w-full border-b ${layout.position === "top" ? "bg-emerald-500 border-emerald-600" : "bg-gray-400 border-gray-500"}`}></div>
                      </div>
                      <span className={`text-xs font-medium text-center ${layout.position === "top" ? "text-emerald-700" : "text-gray-600 group-hover:text-emerald-600"}`}>
                        Top Banner
                      </span>
                    </div>

                    {/* Bottom Banner */}
                    <div
                      onClick={() => setLayout({ ...layout, position: "bottom" })}
                      className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col items-center gap-3 group ${
                        layout.position === "bottom" ? "border-emerald-500 bg-emerald-50/50" : "border-gray-200 hover:border-emerald-300 bg-white"
                      }`}
                    >
                      <div className="w-full aspect-[4/3] rounded-lg bg-gray-100 border border-gray-200 relative overflow-hidden flex flex-col shadow-sm">
                        <div className="h-4 bg-gray-200 border-b border-gray-300 flex items-center gap-1 px-2 shrink-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        </div>
                        <div className="flex-1"></div>
                        <div className={`h-1/3 w-full border-t ${layout.position === "bottom" ? "bg-emerald-500 border-emerald-600" : "bg-gray-400 border-gray-500"}`}></div>
                      </div>
                      <span className={`text-xs font-medium text-center ${layout.position === "bottom" ? "text-emerald-700" : "text-gray-600 group-hover:text-emerald-600"}`}>
                        Bottom Banner
                      </span>
                    </div>

                    {/* Left Floating Box */}
                    <div
                      onClick={() => setLayout({ ...layout, position: "bottom-left" })}
                      className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col items-center gap-3 group ${
                        layout.position === "bottom-left" ? "border-emerald-500 bg-emerald-50/50" : "border-gray-200 hover:border-emerald-300 bg-white"
                      }`}
                    >
                      <div className="w-full aspect-[4/3] rounded-lg bg-gray-100 border border-gray-200 relative overflow-hidden flex flex-col shadow-sm">
                        <div className="h-4 bg-gray-200 border-b border-gray-300 flex items-center gap-1 px-2 shrink-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        </div>
                        <div className="flex-1 relative">
                           <div className={`absolute bottom-2 left-2 w-[45%] h-[40%] rounded ${layout.position === "bottom-left" ? "bg-emerald-500 border border-emerald-600 shadow-md" : "bg-gray-400 border border-gray-500"}`}></div>
                        </div>
                      </div>
                      <span className={`text-xs font-medium text-center ${layout.position === "bottom-left" ? "text-emerald-700" : "text-gray-600 group-hover:text-emerald-600"}`}>
                        Left Floating Box
                      </span>
                    </div>

                    {/* Center Floating Box */}
                    <div
                      onClick={() => setLayout({ ...layout, position: "center" })}
                      className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col items-center gap-3 group ${
                        layout.position === "center" ? "border-emerald-500 bg-emerald-50/50" : "border-gray-200 hover:border-emerald-300 bg-white"
                      }`}
                    >
                      <div className="w-full aspect-[4/3] rounded-lg bg-gray-100 border border-gray-200 relative overflow-hidden flex flex-col shadow-sm">
                        <div className="h-4 bg-gray-200 border-b border-gray-300 flex items-center gap-1 px-2 shrink-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        </div>
                        <div className="flex-1 relative flex items-center justify-center">
                           <div className={`w-[60%] h-[45%] rounded ${layout.position === "center" ? "bg-emerald-500 border border-emerald-600 shadow-md" : "bg-gray-400 border border-gray-500"}`}></div>
                        </div>
                      </div>
                      <span className={`text-xs font-medium text-center ${layout.position === "center" ? "text-emerald-700" : "text-gray-600 group-hover:text-emerald-600"}`}>
                        Center Modal
                      </span>
                    </div>

                    {/* Right Floating Box */}
                    <div
                      onClick={() => setLayout({ ...layout, position: "bottom-right" })}
                      className={`cursor-pointer rounded-xl border-2 p-3 transition-all flex flex-col items-center gap-3 group ${
                        layout.position === "bottom-right" ? "border-emerald-500 bg-emerald-50/50" : "border-gray-200 hover:border-emerald-300 bg-white"
                      }`}
                    >
                      <div className="w-full aspect-[4/3] rounded-lg bg-gray-100 border border-gray-200 relative overflow-hidden flex flex-col shadow-sm">
                        <div className="h-4 bg-gray-200 border-b border-gray-300 flex items-center gap-1 px-2 shrink-0">
                          <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div><div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                        </div>
                        <div className="flex-1 relative">
                           <div className={`absolute bottom-2 right-2 w-[45%] h-[40%] rounded ${layout.position === "bottom-right" ? "bg-emerald-500 border border-emerald-600 shadow-md" : "bg-gray-400 border border-gray-500"}`}></div>
                        </div>
                      </div>
                      <span className={`text-xs font-medium text-center ${layout.position === "bottom-right" ? "text-emerald-700" : "text-gray-600 group-hover:text-emerald-600"}`}>
                        Right Floating Box
                      </span>
                    </div>

                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Text Alignment</label>
                  <select
                    value={layout.alignment}
                    onChange={(e) => setLayout({ ...layout, alignment: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Padding</label>
                  <select
                    value={layout.padding}
                    onChange={(e) => setLayout({ ...layout, padding: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="compact">Compact</option>
                    <option value="normal">Normal</option>
                    <option value="relaxed">Relaxed</option>
                  </select>
                </div>
              </div>
            )}

            {activeTab === "appearance" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Background</label>
                    <div className="flex h-10 w-full overflow-hidden rounded-lg border border-gray-300">
                      <input type="color" value={appearance.backgroundColor} onChange={(e) => setAppearance({ ...appearance, backgroundColor: e.target.value })} className="h-full w-12 cursor-pointer border-0 p-0" />
                      <input type="text" value={appearance.backgroundColor} onChange={(e) => setAppearance({ ...appearance, backgroundColor: e.target.value })} className="w-full px-3 text-sm font-mono outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Text Color</label>
                    <div className="flex h-10 w-full overflow-hidden rounded-lg border border-gray-300">
                      <input type="color" value={appearance.textColor} onChange={(e) => setAppearance({ ...appearance, textColor: e.target.value })} className="h-full w-12 cursor-pointer border-0 p-0" />
                      <input type="text" value={appearance.textColor} onChange={(e) => setAppearance({ ...appearance, textColor: e.target.value })} className="w-full px-3 text-sm font-mono outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Accept Button BG</label>
                    <div className="flex h-10 w-full overflow-hidden rounded-lg border border-gray-300">
                      <input type="color" value={appearance.buttonBgColor} onChange={(e) => setAppearance({ ...appearance, buttonBgColor: e.target.value })} className="h-full w-12 cursor-pointer border-0 p-0" />
                      <input type="text" value={appearance.buttonBgColor} onChange={(e) => setAppearance({ ...appearance, buttonBgColor: e.target.value })} className="w-full px-3 text-sm font-mono outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Accept Button Text</label>
                    <div className="flex h-10 w-full overflow-hidden rounded-lg border border-gray-300">
                      <input type="color" value={appearance.buttonTextColor} onChange={(e) => setAppearance({ ...appearance, buttonTextColor: e.target.value })} className="h-full w-12 cursor-pointer border-0 p-0" />
                      <input type="text" value={appearance.buttonTextColor} onChange={(e) => setAppearance({ ...appearance, buttonTextColor: e.target.value })} className="w-full px-3 text-sm font-mono outline-none" />
                    </div>
                  </div>
                  {content.complianceType === "opt_in" && (
                    <>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">Decline Button BG</label>
                      <div className="flex h-10 w-full overflow-hidden rounded-lg border border-gray-300">
                        <input type="color" value={appearance.declineButtonBgColor !== "transparent" ? appearance.declineButtonBgColor : "#ffffff"} onChange={(e) => setAppearance({ ...appearance, declineButtonBgColor: e.target.value })} className="h-full w-12 cursor-pointer border-0 p-0" />
                        <input type="text" value={appearance.declineButtonBgColor} onChange={(e) => setAppearance({ ...appearance, declineButtonBgColor: e.target.value })} className="w-full px-3 text-sm font-mono outline-none" />
                      </div>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700">Decline Button Text</label>
                      <div className="flex h-10 w-full overflow-hidden rounded-lg border border-gray-300">
                        <input type="color" value={appearance.declineButtonTextColor} onChange={(e) => setAppearance({ ...appearance, declineButtonTextColor: e.target.value })} className="h-full w-12 cursor-pointer border-0 p-0" />
                        <input type="text" value={appearance.declineButtonTextColor} onChange={(e) => setAppearance({ ...appearance, declineButtonTextColor: e.target.value })} className="w-full px-3 text-sm font-mono outline-none" />
                      </div>
                    </div>
                    </>
                  )}
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Link Color</label>
                    <div className="flex h-10 w-full overflow-hidden rounded-lg border border-gray-300">
                      <input type="color" value={appearance.linkColor} onChange={(e) => setAppearance({ ...appearance, linkColor: e.target.value })} className="h-full w-12 cursor-pointer border-0 p-0" />
                      <input type="text" value={appearance.linkColor} onChange={(e) => setAppearance({ ...appearance, linkColor: e.target.value })} className="w-full px-3 text-sm font-mono outline-none" />
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">Border Color</label>
                    <div className="flex h-10 w-full overflow-hidden rounded-lg border border-gray-300">
                      <input type="color" value={appearance.borderColor} onChange={(e) => setAppearance({ ...appearance, borderColor: e.target.value })} className="h-full w-12 cursor-pointer border-0 p-0" />
                      <input type="text" value={appearance.borderColor} onChange={(e) => setAppearance({ ...appearance, borderColor: e.target.value })} className="w-full px-3 text-sm font-mono outline-none" />
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Border Radius</label>
                  <input
                    type="range"
                    min="0"
                    max="24"
                    value={appearance.borderRadius}
                    onChange={(e) => setAppearance({ ...appearance, borderRadius: Number(e.target.value) })}
                    className="w-full accent-emerald-600"
                  />
                  <div className="mt-1 text-center text-xs text-gray-500">{appearance.borderRadius}px</div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">Font Family</label>
                  <select
                    value={appearance.fontFamily}
                    onChange={(e) => setAppearance({ ...appearance, fontFamily: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  >
                    <option value="system-ui, sans-serif">System Default</option>
                    <option value="Arial, sans-serif">Arial</option>
                    <option value="'Inter', sans-serif">Inter</option>
                    <option value="'Roboto', sans-serif">Roboto</option>
                    <option value="'Outfit', sans-serif">Outfit</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Preview Panel */}
        <div className="flex flex-1 flex-col bg-gray-100">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-gray-200 bg-white px-4">
            <span className="text-sm font-medium text-gray-500">Live Preview</span>
            <div className="flex items-center gap-1 rounded-lg bg-gray-100 p-1">
              {[
                { id: "desktop", icon: Monitor },
                { id: "mobile", icon: Smartphone },
              ].map((view) => (
                <button
                  key={view.id}
                  onClick={() => setDeviceView(view.id)}
                  className={`rounded p-1.5 transition-colors ${
                    deviceView === view.id
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  <view.icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto p-4 md:p-8 relative">
            {/* The fake webpage background container */}
            <div
              className="relative transition-all duration-300 ease-out bg-white shadow-md border border-gray-200 overflow-hidden"
              style={{ width: DEVICE_FRAME_WIDTH[deviceView], height: '100%', minHeight: '500px' }}
            >
              {/* Fake content to give context */}
              <div className="p-8 space-y-6 opacity-30 select-none pointer-events-none">
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-4/6"></div>
                </div>
                <div className="h-48 bg-gray-200 rounded w-full mt-8"></div>
              </div>

              {/* LIVE WIDGET PREVIEW */}
              <div style={getContainerStyles()}>
                <div className={getInnerClasses()}>
                  
                  <div className={`flex items-start gap-3 ${layout.alignment === "center" || (deviceView === "mobile" && !layout.position.includes("floating")) ? "flex-col items-center justify-center" : "text-left"}`}>
                    {content.iconEnabled && (
                      <div className="shrink-0 mt-0.5 flex justify-center">
                         <Cookie className="h-6 w-6" style={{ color: appearance.textColor }} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm m-0 leading-relaxed break-words">
                        {content.message}{" "}
                        {content.learnMoreText && content.learnMoreUrl && (
                          <a 
                            href={content.learnMoreUrl.startsWith('http') ? content.learnMoreUrl : `https://${content.learnMoreUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium hover:underline ml-1 inline-block"
                            style={{ color: appearance.linkColor }}
                          >
                            {content.learnMoreText}
                          </a>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className={getActionClasses()}>
                    {content.complianceType === "opt_in" && (
                      <button
                        onClick={(e) => { e.preventDefault(); alert("Preview: Decline clicked"); }}
                        className="px-4 py-2 text-sm font-medium transition-opacity hover:opacity-80 whitespace-nowrap"
                        style={{ 
                          backgroundColor: appearance.declineButtonBgColor,
                          color: appearance.declineButtonTextColor,
                          border: `1px solid ${appearance.borderColor}`,
                          borderRadius: `${appearance.borderRadius}px` 
                        }}
                      >
                        {content.declineButtonText}
                      </button>
                    )}
                    {content.showConfirmButton !== false && (
                      <button
                        onClick={(e) => { e.preventDefault(); alert("Preview: Accept clicked"); }}
                        className="px-5 py-2 text-sm font-medium transition-opacity hover:opacity-90 border-0 whitespace-nowrap"
                        style={{ 
                          backgroundColor: appearance.buttonBgColor,
                          color: appearance.buttonTextColor,
                          borderRadius: `${appearance.borderRadius}px` 
                        }}
                      >
                        {content.buttonText}
                      </button>
                    )}
                  </div>

                </div>
              </div>
              {/* END WIDGET PREVIEW */}
            </div>
          </div>
        </div>
      </div>

      {/* Templates Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Choose a Template</h2>
                <p className="text-sm text-gray-500 mt-1">Select a starting point for your Cookie Consent widget.</p>
              </div>
              <button onClick={() => setShowTemplateModal(false)} className="rounded-full p-2 hover:bg-gray-100">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.id}
                    onClick={() => applyTemplate(tpl.id)}
                    className={`cursor-pointer rounded-xl border-2 p-4 transition-all group ${
                      templateKey === tpl.id ? "border-emerald-500 bg-emerald-50" : "border-gray-200 hover:border-emerald-300"
                    }`}
                  >
                    <div className="aspect-video w-full rounded bg-gray-50 mb-3 flex items-center justify-center overflow-hidden relative border border-gray-200">
                      {/* Mini wireframes */}
                      {tpl.id === "bottom_banner" && <div className="absolute bottom-0 left-0 right-0 h-1/4 bg-emerald-600/80" />}
                      {tpl.id === "top_banner" && <div className="absolute top-0 left-0 right-0 h-1/4 bg-gray-800" />}
                      {tpl.id === "left_floating" && <div className="absolute bottom-2 left-2 h-1/2 w-3/5 bg-white border border-gray-300 rounded shadow" />}
                      {tpl.id === "right_floating" && <div className="absolute bottom-2 right-2 h-1/2 w-3/5 bg-white border border-gray-300 rounded shadow" />}
                      {tpl.id === "center_modal" && <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-3/5 w-4/5 bg-white rounded shadow-md border border-gray-200" />}
                      {tpl.id === "minimal_banner" && <div className="absolute bottom-0 left-0 right-0 h-1/5 bg-gray-200" />}
                      {tpl.id === "privacy_notice" && <div className="absolute bottom-2 left-2 h-3/5 w-3/5 bg-gray-900 rounded shadow" />}
                      {tpl.id === "opt_in" && <div className="absolute bottom-2 right-2 h-1/2 w-3/5 bg-white rounded shadow border border-gray-200" />}
                      {tpl.id === "simple_notice" && <div className="absolute bottom-0 left-0 right-0 h-1/5 bg-emerald-600" />}
                      {tpl.id === "compact_banner" && <div className="absolute top-0 left-0 right-0 h-1/6 bg-white border-b border-gray-200" />}
                    </div>
                    <h3 className="font-semibold text-gray-900 text-sm group-hover:text-emerald-700">{tpl.label}</h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{tpl.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Install Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl flex flex-col overflow-hidden">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-lg font-bold text-gray-900">Install Cookie Consent</h2>
              <button
                onClick={() => setShowInstallModal(false)}
                className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-6 rounded-lg bg-blue-50 p-4 flex gap-3 text-blue-800">
                <Info className="h-5 w-5 shrink-0" />
                <p className="text-sm">
                  Add this code to the <code>&lt;head&gt;</code> or just before the closing <code>&lt;/body&gt;</code> tag of your website.
                </p>
              </div>

              <div className="relative mb-6">
                <div className="absolute right-2 top-2">
                  <button
                    onClick={() => {
                        const code = `<script src="${import.meta.env.VITE_API_BASE_URL || window.location.origin}/embed/cookie-consent.js" data-widget-id="${id}"></script>`;
                      navigator.clipboard.writeText(code);
                      alert("Code copied to clipboard!");
                    }}
                    className="flex items-center gap-1.5 rounded bg-gray-700/50 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700 backdrop-blur-sm transition-colors"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy Code
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-gray-900 p-6 text-sm text-gray-300">
                  <code className="block font-mono">
{`<!-- ORM Consult Cookie Consent Widget -->
<script 
  src="${import.meta.env.VITE_API_BASE_URL || window.location.origin}/embed/cookie-consent.js" 
  data-widget-id="${id}">
</script>`}
                  </code>
                </pre>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setShowInstallModal(false)}
                  className="rounded-lg bg-gray-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
