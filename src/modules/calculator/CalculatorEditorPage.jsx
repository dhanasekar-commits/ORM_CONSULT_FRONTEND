import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, Save, Eye, Send, Settings, Palette, SlidersHorizontal,
  TrendingUp, Activity, Package, Percent, AlertCircle, CheckCircle,
  RefreshCw, Calculator, Monitor, Smartphone,
} from "lucide-react";
import { calculatorApi } from "../../api/calculator";
import { calculate, DEFAULT_SERVICE_TYPES } from "./calculatorEngine";

// ─── Type metadata ────────────────────────────────────────────────────────────
const TYPE_META = {
  emi: { label: "EMI Calculator", icon: TrendingUp, color: "#3B82F6" },
  bmi: { label: "BMI Calculator", icon: Activity, color: "#10B981" },
  shipping: { label: "Shipping Calculator", icon: Package, color: "#F97316" },
  gst: { label: "GST Calculator", icon: Percent, color: "#8B5CF6" },
};

// ─── Default configs per type ─────────────────────────────────────────────────
const DEFAULT_CONFIGS = {
  emi: {
    principal: "",
    annual_rate: "",
    tenure: "12",
    tenure_unit: "months",
    currency_symbol: "₹",
  },
  bmi: {
    weight: "",
    height: "",
    unit_system: "metric",
  },
  shipping: {
    weight: "",
    distance: "",
    service_type: "standard",
  },
  gst: {
    amount: "",
    gst_rate: "18",
    mode: "exclusive",
    intra_state: false,
    currency_symbol: "₹",
  },
};

const DEFAULT_SETTINGS = {
  emi: { currency_symbol: "₹", default_tenure_unit: "months" },
  bmi: { default_unit_system: "metric" },
  shipping: {
    base_cost: 50,
    weight_rate: 10,
    distance_rate: 0.5,
    currency_symbol: "₹",
    service_types: DEFAULT_SERVICE_TYPES,
  },
  gst: {
    default_rate: 18,
    default_mode: "exclusive",
    currency_symbol: "₹",
    preset_rates: [5, 12, 18, 28],
  },
};

const DEFAULT_STYLE = {
  primaryColor: "#10B981",
  backgroundColor: "#ffffff",
  textColor: "#1f2937",
  borderRadius: 12,
  fontFamily: "Inter",
  buttonText: "Calculate",
  showBranding: false,
};

const INPUT_FIELDS = {
  emi: ["principal", "annual_rate", "tenure"],
  bmi: ["weight", "height"],
  shipping: ["weight", "distance"],
  gst: ["amount"],
};

// ─── Live Preview Component ────────────────────────────────────────────────────
function LivePreview({ widget, inputs, results, previewDevice, onCalculate }) {
  const meta = TYPE_META[widget.calculator_type] || TYPE_META.emi;
  const style = widget.style || {};
  const settings = widget.settings || {};

  const bgColor = style.backgroundColor || "#ffffff";
  const textColor = style.textColor || "#1f2937";
  const primaryColor = style.primaryColor || "#10B981";
  const borderRadius = style.borderRadius || 12;
  const fontFamily = style.fontFamily || "Inter";

  const containerStyle = {
    backgroundColor: bgColor,
    color: textColor,
    borderRadius: `${borderRadius}px`,
    fontFamily,
    border: `1px solid #e5e7eb`,
    boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    maxWidth: previewDevice === "mobile" ? "375px" : "100%",
    margin: "0 auto",
    overflow: "hidden",
  };

  const headerStyle = {
    background: `linear-gradient(135deg, ${primaryColor}dd, ${primaryColor})`,
    padding: "16px 20px",
  };

  const btnStyle = {
    backgroundColor: primaryColor,
    color: "#fff",
    borderRadius: `${Math.min(borderRadius, 8)}px`,
    padding: "10px 24px",
    fontWeight: 600,
    fontSize: 14,
    border: "none",
    cursor: "pointer",
    width: "100%",
  };

  const hasBadErrors = results?.errors?.length > 0;
  const hasResults = results?.results && Object.keys(results.results).length > 0 && !results.errors?.length;

  return (
    <div style={containerStyle}>
      {/* Header */}
      <div style={headerStyle}>
        <div className="flex items-center gap-2">
          <meta.icon className="h-5 w-5 text-white/80" />
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>{meta.label}</span>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: "20px" }}>
        {/* EMI Preview */}
        {widget.calculator_type === "emi" && (
          <div className="space-y-3">
            <PreviewField label="Loan Amount" value={inputs?.principal} symbol={settings.currency_symbol || "₹"} />
            <PreviewField label="Annual Interest Rate (%)" value={inputs?.annual_rate} />
            <div className="flex gap-2">
              <PreviewField label="Tenure" value={inputs?.tenure} flex1 />
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>Unit</p>
                <div style={{ padding: "8px 12px", background: "#f9fafb", borderRadius: 6, border: "1px solid #e5e7eb", fontSize: 13, color: textColor }}>
                  {inputs?.tenure_unit || "months"}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* BMI Preview */}
        {widget.calculator_type === "bmi" && (
          <div className="space-y-3">
            <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
              {["metric", "imperial"].map((u) => (
                <div key={u} style={{
                  flex: 1, padding: "6px 10px", borderRadius: 6, textAlign: "center",
                  fontSize: 12, fontWeight: 600, cursor: "pointer",
                  background: inputs?.unit_system === u ? primaryColor : "#f3f4f6",
                  color: inputs?.unit_system === u ? "#fff" : textColor,
                  border: `1px solid ${inputs?.unit_system === u ? primaryColor : "#e5e7eb"}`,
                }}>
                  {u.charAt(0).toUpperCase() + u.slice(1)}
                </div>
              ))}
            </div>
            <PreviewField label={`Weight (${inputs?.unit_system === "imperial" ? "lb" : "kg"})`} value={inputs?.weight} />
            <PreviewField label={`Height (${inputs?.unit_system === "imperial" ? "in" : "cm"})`} value={inputs?.height} />
          </div>
        )}

        {/* Shipping Preview */}
        {widget.calculator_type === "shipping" && (
          <div className="space-y-3">
            <PreviewField label="Package Weight (kg)" value={inputs?.weight} />
            <PreviewField label="Distance (km)" value={inputs?.distance} />
            <div>
              <p style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>Service Type</p>
              <div className="flex gap-2">
                {Object.keys(settings.service_types || DEFAULT_SERVICE_TYPES).map((s) => (
                  <div key={s} style={{
                    flex: 1, padding: "6px 4px", borderRadius: 6, textAlign: "center",
                    fontSize: 11, fontWeight: 600, cursor: "pointer",
                    background: inputs?.service_type === s ? primaryColor : "#f3f4f6",
                    color: inputs?.service_type === s ? "#fff" : textColor,
                    border: `1px solid ${inputs?.service_type === s ? primaryColor : "#e5e7eb"}`,
                    textTransform: "capitalize",
                  }}>
                    {s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* GST Preview */}
        {widget.calculator_type === "gst" && (
          <div className="space-y-3">
            <PreviewField label={`Amount (${inputs?.currency_symbol || "₹"})`} value={inputs?.amount} />
            <div>
              <p style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>GST Rate</p>
              <div className="flex gap-1.5 flex-wrap">
                {(settings.preset_rates || [5, 12, 18, 28]).map((r) => (
                  <div key={r} style={{
                    padding: "4px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer",
                    background: String(inputs?.gst_rate) === String(r) ? primaryColor : "#f3f4f6",
                    color: String(inputs?.gst_rate) === String(r) ? "#fff" : textColor,
                    border: `1px solid ${String(inputs?.gst_rate) === String(r) ? primaryColor : "#e5e7eb"}`,
                  }}>
                    {r}%
                  </div>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {["exclusive", "inclusive"].map((m) => (
                <div key={m} style={{
                  flex: 1, padding: "6px 10px", borderRadius: 6, textAlign: "center",
                  fontSize: 12, fontWeight: 600,
                  background: inputs?.mode === m ? primaryColor : "#f3f4f6",
                  color: inputs?.mode === m ? "#fff" : textColor,
                  border: `1px solid ${inputs?.mode === m ? primaryColor : "#e5e7eb"}`,
                  textTransform: "capitalize",
                }}>
                  {m}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Calculate Button */}
        <button style={{ ...btnStyle, marginTop: 16 }} onClick={onCalculate}>
          {style.buttonText || "Calculate"}
        </button>

        {/* Results */}
        {hasResults && (
          <div style={{ marginTop: 16, padding: 14, background: "#f0fdf4", borderRadius: 8, border: "1px solid #bbf7d0" }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: "#15803d", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>Results</p>
            <ResultsDisplay type={widget.calculator_type} formatted={results.formatted} />
          </div>
        )}

        {hasBadErrors && (
          <div style={{ marginTop: 12, padding: 10, background: "#fef2f2", borderRadius: 6, border: "1px solid #fecaca" }}>
            {results.errors.slice(0, 2).map((e, i) => (
              <p key={i} style={{ fontSize: 12, color: "#dc2626" }}>• {e}</p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PreviewField({ label, value, symbol, flex1 }) {
  return (
    <div style={flex1 ? { flex: 1 } : {}}>
      <p style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>{label}</p>
      <div style={{ padding: "8px 12px", background: "#f9fafb", borderRadius: 6, border: "1px solid #e5e7eb", fontSize: 13, color: "#374151" }}>
        {value ? `${symbol || ""}${value}` : <span style={{ color: "#9ca3af" }}>—</span>}
      </div>
    </div>
  );
}

function ResultsDisplay({ type, formatted }) {
  const rows = {
    emi: [
      ["Monthly EMI", "emi"],
      ["Total Interest", "total_interest"],
      ["Total Payment", "total_payment"],
    ],
    bmi: [
      ["BMI", "bmi"],
      ["Category", "category"],
      ["Healthy Range", "healthy_range"],
    ],
    shipping: [
      ["Shipping Cost", "shipping_cost"],
      ["Delivery Time", "delivery_time"],
      ["Weight Charge", "weight_charge"],
      ["Distance Charge", "distance_charge"],
    ],
    gst: [
      ["Base Price", "base_price"],
      ["GST Amount", "gst_amount"],
      ["Final Price", "final_price"],
      ...(formatted.igst && formatted.igst !== "₹0.00" ? [["IGST", "igst"]] : []),
      ...(formatted.cgst && formatted.cgst !== "₹0.00" ? [["CGST", "cgst"], ["SGST", "sgst"]] : []),
    ],
  }[type] || [];

  return (
    <div className="space-y-2">
      {rows.map(([label, key]) => (
        formatted[key] ? (
          <div key={key} style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
            <span style={{ color: "#374151" }}>{label}</span>
            <span style={{ fontWeight: 700, color: "#15803d" }}>{formatted[key]}</span>
          </div>
        ) : null
      ))}
    </div>
  );
}

// ─── Main Editor ──────────────────────────────────────────────────────────────
export default function CalculatorEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [widget, setWidget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [activeTab, setActiveTab] = useState("build");
  const [previewDevice, setPreviewDevice] = useState("desktop");

  const saveTimer = useRef(null);

  const scheduleSave = (newConfig, newSettings, newStyle) => {
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      try {
        const updated = await calculatorApi.update(id, {
          config: newConfig,
          settings: newSettings,
          style: newStyle,
        });
        setWidget((w) => ({ ...w, ...updated }));
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
      } catch (err) {
        console.error("Auto-save failed", err);
      } finally {
        setSaving(false);
      }
    }, 800);
  };

  // Live input state for preview
  const [liveInputs, setLiveInputs] = useState({});
  const [calcResults, setCalcResults] = useState(null);

  // Local editable copies
  const [config, setConfig] = useState({});
  const [settings, setSettings] = useState({});
  const [style, setStyle] = useState({ ...DEFAULT_STYLE });

  useEffect(() => {
    calculatorApi.get(id).then((w) => {
      setWidget(w);
      const cfg = { ...(DEFAULT_CONFIGS[w.calculator_type] || {}), ...(w.config || {}) };
      const stt = { ...(DEFAULT_SETTINGS[w.calculator_type] || {}), ...(w.settings || {}) };
      const sty = { ...DEFAULT_STYLE, ...(w.style || {}) };
      
      setConfig(cfg);
      setSettings(stt);
      setStyle(sty);
      setLiveInputs(cfg);
      setLoading(false);
    }).catch(() => {
      alert("Failed to load widget");
      navigate("/dashboard/widgets/calculator");
    });
  }, [id]);

  const handleCalculate = () => {
    if (!widget) return;
    const result = calculate(widget.calculator_type, liveInputs, settings);
    setCalcResults(result);
  };

  const handleInputChange = (key, val) => {
    setLiveInputs((prev) => ({ ...prev, [key]: val }));
    setConfig((prev) => {
      const newConfig = { ...prev, [key]: val };
      scheduleSave(newConfig, settings, style);
      return newConfig;
    });
    
    if (calcResults) {
      setCalcResults(null);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await calculatorApi.update(id, {
        config,
        settings,
        style,
      });
      setWidget((w) => ({ ...w, ...updated }));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      alert("Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      const updated = await calculatorApi.publish(id);
      setWidget((w) => ({ ...w, ...updated }));
    } catch (err) {
      alert("Failed to publish");
    } finally {
      setPublishing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
      </div>
    );
  }

  const meta = TYPE_META[widget.calculator_type] || TYPE_META.emi;
  const Icon = meta.icon;

  return (
    <div className="flex h-screen flex-col bg-gray-50">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate("/dashboard/widgets/calculator")} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: meta.color }}>
              <Icon className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-semibold text-gray-900">{widget.name}</h1>
              <p className="text-xs text-gray-500">{meta.label}</p>
            </div>
          </div>
          <span className={`ml-2 rounded-full px-2.5 py-0.5 text-xs font-medium ${widget.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
            {widget.status}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {saveSuccess && <span className="flex items-center gap-1 text-xs text-emerald-600"><CheckCircle className="h-3.5 w-3.5" /> Saved</span>}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-lg bg-gray-900 px-3.5 py-2 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-60 transition-colors"
          >
            {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save
          </button>
          <button
            onClick={handlePublish}
            disabled={publishing}
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${widget.status === "published" ? "bg-amber-100 text-amber-700 hover:bg-amber-200" : "bg-emerald-600 text-white hover:bg-emerald-700"}`}
          >
            {publishing ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {widget.status === "published" ? "Unpublish" : "Publish"}
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel */}
        <div className="flex w-80 shrink-0 flex-col border-r border-gray-200 bg-white">
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            {[
              { id: "build", label: "Build", icon: Calculator },
              { id: "settings", label: "Settings", icon: SlidersHorizontal },
              { id: "style", label: "Style", icon: Palette },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${activeTab === tab.id ? "border-b-2 border-emerald-600 text-emerald-600" : "text-gray-500 hover:text-gray-700"}`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* BUILD TAB */}
            {activeTab === "build" && (
              <BuildTab
                type={widget.calculator_type}
                inputs={liveInputs}
                settings={settings}
                onChange={handleInputChange}
              />
            )}

            {/* SETTINGS TAB */}
            {activeTab === "settings" && (
              <SettingsTab
                type={widget.calculator_type}
                settings={settings}
                onChange={(key, val) => {
                  setSettings((s) => {
                    const newSettings = { ...s, [key]: val };
                    scheduleSave(config, newSettings, style);
                    return newSettings;
                  });
                }}
                onServiceTypesChange={(svcTypes) => {
                  setSettings((s) => {
                    const newSettings = { ...s, service_types: svcTypes };
                    scheduleSave(config, newSettings, style);
                    return newSettings;
                  });
                }}
              />
            )}

            {/* STYLE TAB */}
            {activeTab === "style" && (
              <StyleTab 
                style={style} 
                onChange={(key, val) => {
                  setStyle((s) => {
                    const newStyle = { ...s, [key]: val };
                    scheduleSave(config, settings, newStyle);
                    return newStyle;
                  });
                }} 
              />
            )}
          </div>
        </div>

        {/* Right Preview */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">Live Preview</span>
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 p-1">
              <button
                onClick={() => setPreviewDevice("desktop")}
                className={`rounded p-1.5 transition-colors ${previewDevice === "desktop" ? "bg-white shadow-sm text-gray-900" : "text-gray-400"}`}
              >
                <Monitor className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPreviewDevice("mobile")}
                className={`rounded p-1.5 transition-colors ${previewDevice === "mobile" ? "bg-white shadow-sm text-gray-900" : "text-gray-400"}`}
              >
                <Smartphone className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto bg-gray-100 p-6">
            <div className={previewDevice === "mobile" ? "mx-auto" : ""} style={{ maxWidth: previewDevice === "mobile" ? "375px" : "600px", margin: "0 auto" }}>
              <LivePreview
                widget={{ ...widget, style, settings }}
                inputs={liveInputs}
                results={calcResults}
                previewDevice={previewDevice}
                onCalculate={handleCalculate}
              />

              {/* Validation info under preview */}
              {calcResults?.errors?.length > 0 && (
                <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <span className="text-xs font-medium text-amber-700">Validation (live)</span>
                  </div>
                  {calcResults.errors.map((e, i) => (
                    <p key={i} className="text-xs text-amber-700">• {e}</p>
                  ))}
                </div>
              )}
              {calcResults?.results && Object.keys(calcResults.results).length > 0 && !calcResults.errors?.length && (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-medium text-emerald-700">Calculation valid ✓</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Shared Components ────────────────────────────────────────────────────────

const SHARED_INPUT_CLASS = "w-full rounded-lg border border-gray-300 p-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500";
const SHARED_LABEL_CLASS = "mb-1.5 block text-sm font-medium text-gray-700";

function BuildField({ label, name, type: ftype = "number", placeholder, children, inputs, onChange }) {
  return (
    <div>
      <label className={SHARED_LABEL_CLASS}>{label}</label>
      {children || (
        <input
          type={ftype}
          placeholder={placeholder}
          value={inputs[name] ?? ""}
          onChange={(e) => onChange(name, e.target.value)}
          className={SHARED_INPUT_CLASS}
        />
      )}
    </div>
  );
}

// ─── Build Tab ────────────────────────────────────────────────────────────────
function BuildTab({ type, inputs, settings, onChange }) {
  const inputClass = SHARED_INPUT_CLASS;
  const labelClass = SHARED_LABEL_CLASS;

  if (type === "emi") return (
    <div className="space-y-4">
      <BuildField label="Loan Amount" name="principal" placeholder="e.g. 500000" inputs={inputs} onChange={onChange} />
      <BuildField label="Annual Interest Rate (%)" name="annual_rate" placeholder="e.g. 8.5" inputs={inputs} onChange={onChange} />
      <div className="grid grid-cols-2 gap-3">
        <BuildField label="Tenure" name="tenure" placeholder="e.g. 60" inputs={inputs} onChange={onChange} />
        <div>
          <label className={labelClass}>Unit</label>
          <select value={inputs.tenure_unit || "months"} onChange={(e) => onChange("tenure_unit", e.target.value)} className={inputClass}>
            <option value="months">Months</option>
            <option value="years">Years</option>
          </select>
        </div>
      </div>
      <BuildField label="Currency Symbol" name="currency_symbol" type="text" placeholder="₹" inputs={inputs} onChange={onChange} />
    </div>
  );

  if (type === "bmi") return (
    <div className="space-y-4">
      <div>
        <label className={labelClass}>Unit System</label>
        <div className="grid grid-cols-2 gap-2">
          {["metric", "imperial"].map((u) => (
            <button key={u} onClick={() => onChange("unit_system", u)}
              className={`rounded-lg border-2 py-2 text-sm font-medium transition-all capitalize ${inputs.unit_system === u ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
              {u}
            </button>
          ))}
        </div>
      </div>
      <BuildField label={`Weight (${inputs.unit_system === "imperial" ? "lb" : "kg"})`} name="weight" placeholder={inputs.unit_system === "imperial" ? "e.g. 160" : "e.g. 70"} inputs={inputs} onChange={onChange} />
      <BuildField label={`Height (${inputs.unit_system === "imperial" ? "in" : "cm"})`} name="height" placeholder={inputs.unit_system === "imperial" ? "e.g. 68" : "e.g. 175"} inputs={inputs} onChange={onChange} />
    </div>
  );

  if (type === "shipping") {
    const svcTypes = settings.service_types || DEFAULT_SERVICE_TYPES;
    return (
      <div className="space-y-4">
        <BuildField label="Package Weight (kg)" name="weight" placeholder="e.g. 2.5" inputs={inputs} onChange={onChange} />
        <BuildField label="Distance (km)" name="distance" placeholder="e.g. 100" inputs={inputs} onChange={onChange} />
        <div>
          <label className={labelClass}>Service Type</label>
          <div className="grid grid-cols-1 gap-2">
            {Object.entries(svcTypes).map(([key, svc]) => (
              <button key={key} onClick={() => onChange("service_type", key)}
                className={`flex items-center justify-between rounded-lg border-2 px-3 py-2 text-sm transition-all ${inputs.service_type === key ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                <span className="font-medium capitalize">{key}</span>
                <span className="text-xs opacity-70">{svc.delivery} · ×{svc.multiplier}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (type === "gst") {
    const presets = settings.preset_rates || [5, 12, 18, 28];
    return (
      <div className="space-y-4">
        <BuildField label="Amount" name="amount" placeholder="e.g. 10000" inputs={inputs} onChange={onChange} />
        <div>
          <label className={labelClass}>GST Rate (%)</label>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {presets.map((r) => (
              <button key={r} onClick={() => onChange("gst_rate", String(r))}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-all ${String(inputs.gst_rate) === String(r) ? "bg-emerald-600 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}>
                {r}%
              </button>
            ))}
          </div>
          <input type="number" placeholder="Custom rate" value={inputs.gst_rate ?? ""} onChange={(e) => onChange("gst_rate", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Calculation Mode</label>
          <div className="grid grid-cols-2 gap-2">
            {["exclusive", "inclusive"].map((m) => (
              <button key={m} onClick={() => onChange("mode", m)}
                className={`rounded-lg border-2 py-2 text-sm font-medium capitalize transition-all ${inputs.mode === m ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                {m}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-gray-500">
            {inputs.mode === "inclusive" ? "GST already included in amount — extract it." : "Add GST on top of the entered amount."}
          </p>
        </div>
        <div>
          <label className={labelClass}>Tax Split</label>
          <div className="grid grid-cols-2 gap-2">
            {[["intra", true, "Intra-State (CGST+SGST)"], ["inter", false, "Inter-State (IGST)"]].map(([k, val, lbl]) => (
              <button key={k} onClick={() => onChange("intra_state", val)}
                className={`rounded-lg border-2 px-2 py-2 text-xs font-medium transition-all ${Boolean(inputs.intra_state) === val ? "border-emerald-500 bg-emerald-50 text-emerald-700" : "border-gray-200 text-gray-600 hover:border-gray-300"}`}>
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <BuildField label="Currency Symbol" name="currency_symbol" type="text" placeholder="₹" inputs={inputs} onChange={onChange} />
      </div>
    );
  }

  return null;
}

// ─── Settings Tab ─────────────────────────────────────────────────────────────
function SettingsTab({ type, settings, onChange, onServiceTypesChange }) {
  const inputClass = "w-full rounded-lg border border-gray-300 p-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500";
  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  if (type === "emi") return (
    <div className="space-y-4">
      <p className="text-xs text-gray-500">Configure default values for the EMI calculator.</p>
      <div>
        <label className={labelClass}>Currency Symbol</label>
        <input type="text" value={settings.currency_symbol || "₹"} onChange={(e) => onChange("currency_symbol", e.target.value)} className={inputClass} />
      </div>
      <div>
        <label className={labelClass}>Default Tenure Unit</label>
        <select value={settings.default_tenure_unit || "months"} onChange={(e) => onChange("default_tenure_unit", e.target.value)} className={inputClass}>
          <option value="months">Months</option>
          <option value="years">Years</option>
        </select>
      </div>
    </div>
  );

  if (type === "bmi") return (
    <div className="space-y-4">
      <p className="text-xs text-gray-500">Configure defaults for the BMI calculator.</p>
      <div>
        <label className={labelClass}>Default Unit System</label>
        <select value={settings.default_unit_system || "metric"} onChange={(e) => onChange("default_unit_system", e.target.value)} className={inputClass}>
          <option value="metric">Metric (kg / cm)</option>
          <option value="imperial">Imperial (lb / in)</option>
        </select>
      </div>
    </div>
  );

  if (type === "shipping") {
    const svcTypes = settings.service_types || DEFAULT_SERVICE_TYPES;
    return (
      <div className="space-y-4">
        <p className="text-xs text-gray-500">Set your own rates. These are used in the public embed calculation.</p>
        <div>
          <label className={labelClass}>Currency Symbol</label>
          <input type="text" value={settings.currency_symbol || "₹"} onChange={(e) => onChange("currency_symbol", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Base Cost</label>
          <input type="number" value={settings.base_cost ?? 50} onChange={(e) => onChange("base_cost", parseFloat(e.target.value) || 0)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Weight Rate (per kg)</label>
          <input type="number" value={settings.weight_rate ?? 10} onChange={(e) => onChange("weight_rate", parseFloat(e.target.value) || 0)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Distance Rate (per km)</label>
          <input type="number" step="0.01" value={settings.distance_rate ?? 0.5} onChange={(e) => onChange("distance_rate", parseFloat(e.target.value) || 0)} className={inputClass} />
        </div>
        <div>
          <p className={labelClass}>Service Types</p>
          {Object.entries(svcTypes).map(([key, svc]) => (
            <div key={key} className="mb-3 rounded-lg border border-gray-200 p-3 bg-gray-50">
              <p className="mb-2 text-xs font-semibold text-gray-700 capitalize">{key}</p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-500">Multiplier</label>
                  <input type="number" step="0.1" value={svc.multiplier ?? 1} onChange={(e) => {
                    const updated = { ...svcTypes, [key]: { ...svc, multiplier: parseFloat(e.target.value) || 1 } };
                    onServiceTypesChange(updated);
                  }} className={inputClass} />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Delivery</label>
                  <input type="text" value={svc.delivery ?? ""} onChange={(e) => {
                    const updated = { ...svcTypes, [key]: { ...svc, delivery: e.target.value } };
                    onServiceTypesChange(updated);
                  }} className={inputClass} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === "gst") {
    const presets = settings.preset_rates || [5, 12, 18, 28];
    return (
      <div className="space-y-4">
        <p className="text-xs text-gray-500">Configure GST defaults and preset rates.</p>
        <div>
          <label className={labelClass}>Currency Symbol</label>
          <input type="text" value={settings.currency_symbol || "₹"} onChange={(e) => onChange("currency_symbol", e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Default GST Rate (%)</label>
          <input type="number" value={settings.default_rate ?? 18} onChange={(e) => onChange("default_rate", parseFloat(e.target.value) || 0)} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Default Mode</label>
          <select value={settings.default_mode || "exclusive"} onChange={(e) => onChange("default_mode", e.target.value)} className={inputClass}>
            <option value="exclusive">Exclusive (add GST on top)</option>
            <option value="inclusive">Inclusive (extract GST)</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Preset Rates</label>
          <p className="mb-2 text-xs text-gray-500">Comma-separated values shown as quick-select buttons.</p>
          <input
            type="text"
            value={presets.join(", ")}
            onChange={(e) => {
              const vals = e.target.value.split(",").map((v) => parseFloat(v.trim())).filter((v) => !isNaN(v));
              onChange("preset_rates", vals);
            }}
            className={inputClass}
            placeholder="5, 12, 18, 28"
          />
        </div>
      </div>
    );
  }

  return null;
}

// ─── Style Tab ─────────────────────────────────────────────────────────────────
function StyleTab({ style, onChange }) {
  const inputClass = "w-full rounded-lg border border-gray-300 p-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500";
  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  return (
    <div className="space-y-4">
      <div>
        <label className={labelClass}>Primary Color</label>
        <div className="flex gap-2">
          <input type="color" value={style.primaryColor || "#10B981"} onChange={(e) => onChange("primaryColor", e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-gray-300 p-1" />
          <input type="text" value={style.primaryColor || "#10B981"} onChange={(e) => onChange("primaryColor", e.target.value)} className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass}>Background Color</label>
        <div className="flex gap-2">
          <input type="color" value={style.backgroundColor || "#ffffff"} onChange={(e) => onChange("backgroundColor", e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-gray-300 p-1" />
          <input type="text" value={style.backgroundColor || "#ffffff"} onChange={(e) => onChange("backgroundColor", e.target.value)} className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass}>Text Color</label>
        <div className="flex gap-2">
          <input type="color" value={style.textColor || "#1f2937"} onChange={(e) => onChange("textColor", e.target.value)} className="h-10 w-12 cursor-pointer rounded-lg border border-gray-300 p-1" />
          <input type="text" value={style.textColor || "#1f2937"} onChange={(e) => onChange("textColor", e.target.value)} className={inputClass} />
        </div>
      </div>
      <div>
        <label className={labelClass}>Border Radius: {style.borderRadius || 12}px</label>
        <input type="range" min="0" max="24" value={style.borderRadius || 12} onChange={(e) => onChange("borderRadius", parseInt(e.target.value))} className="w-full" />
      </div>
      <div>
        <label className={labelClass}>Font Family</label>
        <select value={style.fontFamily || "Inter"} onChange={(e) => onChange("fontFamily", e.target.value)} className={inputClass}>
          {["Inter", "Roboto", "Outfit", "Arial", "System Default"].map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>Button Text</label>
        <input type="text" value={style.buttonText || "Calculate"} onChange={(e) => onChange("buttonText", e.target.value)} className={inputClass} placeholder="Calculate" />
      </div>
    </div>
  );
}
