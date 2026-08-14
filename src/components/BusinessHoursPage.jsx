import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  Plus,
  Grid,
  List as ListIcon,
  Search,
  Check,
  Code,
} from "lucide-react";
import { businessHoursApi } from "../api/businessHours.js";
import CreateWidgetModal from "../dashboard/components/CreateWidgetModal.jsx";
import WidgetCard from "../dashboard/components/WidgetCard.jsx";

function BusinessHoursPage() {
  const navigate = useNavigate();
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newWidgetName, setNewWidgetName] = useState("");
  const [creating, setCreating] = useState(false);
  const [installWidgetId, setInstallWidgetId] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    loadWidgets();
  }, []);

  async function loadWidgets() {
    setLoading(true);
    try {
      const data = await businessHoursApi.list();
      setWidgets(data || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load Business Hours widgets. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateWidget(e) {
    e.preventDefault();
    if (!newWidgetName.trim()) return;
    setCreating(true);
    try {
      const created = await businessHoursApi.create(newWidgetName.trim());
      setShowCreateModal(false);
      setNewWidgetName("");
      navigate(`/dashboard/widgets/business-hours/${created.id}/edit`);
    } catch (err) {
      alert("Failed to create widget: " + (err.response?.data?.detail || err.message));
    } finally {
      setCreating(false);
    }
  }

  async function handleDuplicate(id) {
    try {
      const dup = await businessHoursApi.duplicate(id);
      setWidgets((prev) => [dup, ...prev]);
    } catch (err) {
      alert("Failed to duplicate widget");
    }
  }

  async function handleRename(id, newName) {
    try {
      const updated = await businessHoursApi.update(id, { name: newName });
      setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, name: updated.name } : w)));
    } catch (err) {
      alert("Failed to rename widget");
    }
  }

  async function handleToggleVisibility(id, newStatus) {
    try {
      const updated = await businessHoursApi.update(id, { status: newStatus });
      setWidgets((prev) => prev.map((w) => (w.id === id ? { ...w, status: updated.status } : w)));
    } catch (err) {
      alert("Failed to update widget visibility");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this widget?")) return;
    try {
      await businessHoursApi.remove(id);
      setWidgets((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      alert("Failed to delete widget");
    }
  }

  const filteredWidgets = widgets.filter((w) =>
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalViews = widgets.reduce((acc, w) => acc + (w.views || 0), 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 text-gray-800">
      {/* Top Banner / Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Business Hours</h1>
          <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gray-600 border border-gray-200">
            BASIC PACK
          </span>
        </div>

        <div className="flex items-center gap-6 text-xs text-gray-500 font-medium">
          <div>
            <span className="tracking-wider uppercase font-semibold text-gray-400 block text-[10px]">WIDGETS</span>
            <span className="text-sm font-semibold text-emerald-600">{widgets.length}</span>
            <span className="text-gray-400"> / 3</span>
          </div>

          <div className="min-w-[140px]">
            <div className="flex justify-between text-[11px] mb-1 font-semibold text-gray-700">
              <span className="uppercase text-[10px] text-gray-400">VIEWS</span>
              <span>{totalViews.toLocaleString()} / 5,000</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${Math.min(100, (totalViews / 5000) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Widgets Tab Single Navigation Bar */}
      <div className="mb-6 border-b border-gray-200 flex items-center justify-between">
        <div className="flex gap-8">
          <button className="pb-3 text-sm font-semibold relative text-gray-900 border-b-2 border-emerald-500">
            Widgets
          </button>
        </div>
      </div>

      {/* Search and Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-gray-200 bg-white p-1 shadow-xs">
            <button
              onClick={() => setViewMode("grid")}
              className={`rounded p-1.5 transition-colors ${
                viewMode === "grid" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`rounded p-1.5 transition-colors ${
                viewMode === "list" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"
              }`}
            >
              <ListIcon size={16} />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search widgets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm text-gray-800 placeholder-gray-400 shadow-xs focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-emerald-600 transition-colors"
          >
            <Plus size={16} /> Create Widget
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Widgets Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-48 animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
      ) : filteredWidgets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <Clock className="mx-auto mb-3 h-12 w-12 text-gray-300" />
          <h3 className="text-base font-semibold text-gray-900">No Business Hours widgets found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Create your first Business Hours widget to show your opening times on your website.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-600"
          >
            <Plus size={16} /> Create Widget
          </button>
        </div>
      ) : (
        <div className={viewMode === "grid" ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-4"}>
          <AnimatePresence>
            {filteredWidgets.map((w) => (
              <WidgetCard
                key={w.id}
                widget={w}
                viewMode={viewMode}
                baseRoute="/dashboard/widgets/business-hours"
                onRename={handleRename}
                onToggleVisibility={handleToggleVisibility}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
                onInstall={() => setInstallWidgetId(w.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Create Widget Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-bold text-gray-900">Create Business Hours Widget</h2>
            <p className="mt-1 text-xs text-gray-500">Enter a name for your new Business Hours widget.</p>
            <form onSubmit={handleCreateWidget} className="mt-4">
              <input
                type="text"
                placeholder="e.g. LCWD Business Hours"
                value={newWidgetName}
                onChange={(e) => setNewWidgetName(e.target.value)}
                autoFocus
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating || !newWidgetName.trim()}
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Widget"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Install Embed Snippet Modal */}
      {installWidgetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900">Embed Business Hours</h2>
            <p className="mt-1 text-xs text-gray-500">Copy and paste this HTML snippet into your website code where you want the widget to appear.</p>

            <div className="mt-4 relative rounded-lg bg-gray-900 p-4 text-xs font-mono text-emerald-400">
              <code>
                {`<div id="business-hours-widget-${installWidgetId}"></div>\n<script src="${window.location.origin}/embed/business-hours.js" data-widget-id="${installWidgetId}" async></script>`}
              </code>
            </div>

            <div className="mt-6 flex justify-between items-center">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    `<div id="business-hours-widget-${installWidgetId}"></div>\n<script src="${window.location.origin}/embed/business-hours.js" data-widget-id="${installWidgetId}" async></script>`
                  );
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-600"
              >
                {copied ? <Check size={14} /> : <Code size={14} />} {copied ? "Copied!" : "Copy Snippet"}
              </button>
              <button
                onClick={() => setInstallWidgetId(null)}
                className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BusinessHoursPage;