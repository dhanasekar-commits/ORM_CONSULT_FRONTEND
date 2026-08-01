import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { widgetsApi } from "../api/widgets.js";
import ContentPanel from "../dashboard/editor/ContentPanel.jsx";
import LayoutPanel from "../dashboard/editor/LayoutPanel.jsx";
import HeaderPanel from "../dashboard/editor/HeaderPanel.jsx";
import ReviewPanel from "../dashboard/editor/ReviewPanel.jsx";
import StylePanel from "../dashboard/editor/StylePanel.jsx";
import EditorPreview from "../dashboard/editor/EditorPreview.jsx";
import EmbedCodeBox from "../dashboard/editor/EmbedCodeBox.jsx";
import MapContentPanel from "../dashboard/editor/MapContentPanel.jsx";
import MapSettingsPanel from "../dashboard/editor/MapSettingsPanel.jsx";
import MapDisplayPanel from "../dashboard/editor/MapDisplayPanel.jsx";
import MapEditorPreview from "../dashboard/editor/MapEditorPreview.jsx";
import QrContentPanel from "../dashboard/editor/QrContentPanel.jsx";
import QrStylePanel from "../dashboard/editor/QrStylePanel.jsx";
import QrEditorPreview from "../dashboard/editor/QrEditorPreview.jsx";
import { buildQrData } from "../dashboard/editor/qrDataBuilders.js";

const TABS = [
  { key: "content", label: "Content" },
  { key: "layout", label: "Layout" },
  { key: "header", label: "Header" },
  { key: "review", label: "Review" },
  { key: "style", label: "Style" },
];

const MAPS_TABS = [
  { key: "content", label: "Content" },
  { key: "settings", label: "Map Settings" },
  { key: "display", label: "Display" },
];

const QR_TABS = [
  { key: "content", label: "Generate" },
  { key: "style", label: "Style" },
];



function WidgetEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [widget, setWidget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("content");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadWidget();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadWidget() {
    setLoading(true);
    try {
      const data = await widgetsApi.get(id);
      setWidget(data);
      setError("");
    } catch (err) {
      setError("Could not load this widget.");
    } finally {
      setLoading(false);
    }
  }

  async function handleStyleChange({ style, layout }) {
    setWidget((w) => ({ ...w, style_json: style, layout_json: layout }));
    // Debounced-ish: save immediately, small payloads, no need to over-engineer
    try {
      await widgetsApi.update(id, { style_json: style, layout_json: layout });
    } catch {
      // non-fatal — local state already reflects the change
    }
  }

  function handleLayoutChange(newLayout) {
    handleStyleChange({ style: widget.style_json, layout: newLayout });
  }

  function handleStyleFieldChange(newStyle) {
    handleStyleChange({ style: newStyle, layout: widget.layout_json });
  }

  async function handlePublish() {
    setSaving(true);
    try {
      const updated = await widgetsApi.update(id, {
        status: widget.status === "published" ? "draft" : "published",
      });
      setWidget(updated);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not update status");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="p-6 text-sm text-gray-500">Loading widget…</p>;
  }

  if (!widget) {
    return <p className="p-6 text-sm text-red-600">{error || "Widget not found"}</p>;
  }

  return (
    <div className="flex h-[calc(100vh-65px)] flex-col">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-gray-100 bg-white px-6 py-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-900">{widget.name}</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${
              widget.status === "published"
                ? "bg-green-50 text-green-700"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {widget.status}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {(() => {
            const canPublish =
              widget.type === "qr_code" ? !!buildQrData((widget.layout_json || {}).content) : !!widget.source;
            return (
              <button
                onClick={handlePublish}
                disabled={saving || !canPublish}
                title={!canPublish ? (widget.type === "qr_code" ? "Fill in the Generate tab first" : "Connect a business first") : undefined}
                className="gradient-btn rounded-lg px-4 py-2 text-sm disabled:opacity-50"
              >
                {saving ? "…" : widget.status === "published" ? "Unpublish" : "Publish"}
              </button>
            );
          })()}
          <button
            onClick={() => navigate("/dashboard")}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>

      {error && (
        <div className="mx-6 mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">{error}</div>
      )}

<div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <div className="w-80 shrink-0 overflow-y-auto border-r border-gray-100 bg-white p-5">
          <div className="mb-4 flex gap-1 rounded-lg bg-gray-100 p-1 text-xs">
            {(widget.type === "google_maps" ? MAPS_TABS : widget.type === "qr_code" ? QR_TABS : TABS).map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 rounded-md py-1.5 font-medium transition-colors ${
                  activeTab === tab.key ? "bg-white shadow-sm text-gray-900" : "text-gray-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "content" && widget.type === "google_maps" && (
            <MapContentPanel widget={widget} onWidgetUpdate={setWidget} />
          )}
          {activeTab === "content" && widget.type === "qr_code" && (
            <QrContentPanel layout={widget.layout_json} onChange={handleLayoutChange} />
          )}
          {activeTab === "content" && widget.type !== "google_maps" && widget.type !== "qr_code" && (
            <ContentPanel widget={widget} onWidgetUpdate={setWidget} />
          )}
          {activeTab === "style" && widget.type === "qr_code" && (
            <QrStylePanel style={widget.style_json} onChange={handleStyleFieldChange} />
          )}
          {activeTab === "settings" && widget.type === "google_maps" && (
            <MapSettingsPanel layout={widget.layout_json} onChange={handleLayoutChange} />
          )}
          {activeTab === "display" && widget.type === "google_maps" && (
            <MapDisplayPanel style={widget.style_json} onChange={handleStyleFieldChange} />
          )}
          {activeTab === "layout" && (
            <LayoutPanel layout={widget.layout_json} onChange={handleLayoutChange} />
          )}
          {activeTab === "header" && (
            <HeaderPanel style={widget.style_json} onChange={handleStyleFieldChange} />
          )}
          {activeTab === "review" && (
            <ReviewPanel style={widget.style_json} onChange={handleStyleFieldChange} />
          )}
          {activeTab === "style" && widget.type !== "qr_code" && (
            <StylePanel
              style={widget.style_json}
              layout={widget.layout_json}
              onChange={handleStyleChange}
            />
          )}

          {widget.status === "published" && (
            <div className="mt-6">
              <EmbedCodeBox widgetId={widget.id} />
            </div>
          )}
        </div>

        {/* Preview */}
        <div className="flex-1 overflow-y-auto bg-gray-50 p-8">
          {widget.type === "google_maps" ? (
            <MapEditorPreview widget={widget} />
          ) : widget.type === "qr_code" ? (
            <QrEditorPreview widget={widget} />
          ) : (
            <EditorPreview widget={widget} />
          )}
        </div>
      </div>
    </div>
  );
}

export default WidgetEditorPage;
