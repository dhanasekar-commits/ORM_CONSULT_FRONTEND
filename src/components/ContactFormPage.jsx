import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Grid,
  List as ListIcon,
  ClipboardList,
} from "lucide-react";
import { contactFormApi } from "../api/contactForm.js";
import CreateWidgetModal from "../dashboard/components/CreateWidgetModal.jsx";
import WidgetCard from "../dashboard/components/WidgetCard.jsx";

// A real (not static-placeholder) miniature render of the form's actual
// fields, widths, and button color -- reflects live config, per the
// requirement that the dashboard thumbnail must not be a fake image.
function FormThumbnail({ widget }) {
  const fields = widget.fields || [];
  const appearance = widget.appearance || {};
  const button = appearance.button || {};

  return (
    <div
      className="h-full w-full overflow-hidden rounded-lg border border-gray-200 p-3"
      style={{ backgroundColor: appearance.formBackground || "#ffffff" }}
    >
      <div className="grid grid-cols-2 gap-1.5">
        {fields.slice(0, 6).map((f, idx) => (
          <div key={idx} className={f.width === "full" ? "col-span-2" : "col-span-1"}>
            <div className="mb-1 h-1.5 w-2/3 rounded" style={{ backgroundColor: appearance.labelColor || "#111827", opacity: 0.7 }} />
            <div
              className="h-4 w-full rounded"
              style={{
                backgroundColor: appearance.fieldBackground || "#f3f4f6",
                border: `1px solid ${appearance.fieldBorderColor || "#d1d5db"}`,
              }}
            />
          </div>
        ))}
      </div>
      <div
        className="mt-2 h-4 w-14 rounded"
        style={{ backgroundColor: button.backgroundColor || "#dc2626" }}
      />
    </div>
  );
}

function ContactFormPage() {
  const navigate = useNavigate();
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadWidgets();
  }, []);

  async function loadWidgets() {
    setLoading(true);
    try {
      const data = await contactFormApi.list();
      setWidgets(data || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load Contact Form widgets. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateWidget(newWidgetName) {
    if (!newWidgetName.trim()) return;
    setCreating(true);
    try {
      const created = await contactFormApi.create(newWidgetName.trim());
      setShowCreateModal(false);
      navigate(`/dashboard/widgets/contact-form/${created.id}/edit`);
    } catch (err) {
      alert("Failed to create widget: " + (err.response?.data?.detail || err.message));
    } finally {
      setCreating(false);
    }
  }

  async function handleDuplicate(id) {
    try {
      const dup = await contactFormApi.duplicate(id);
      setWidgets((prev) => [dup, ...prev]);
    } catch (err) {
      alert("Failed to duplicate widget");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this widget?")) return;
    try {
      await contactFormApi.remove(id);
      setWidgets((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      alert("Failed to delete widget");
    }
  }

  const filteredWidgets = widgets.filter((w) => w.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const totalViews = widgets.reduce((acc, w) => acc + (w.views || 0), 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 text-gray-800">
      {/* Top Banner / Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Contact Form</h1>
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
              <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${Math.min(100, (totalViews / 5000) * 100)}%` }} />
            </div>
          </div>
        </div>
      </div>


      {/* Search and Action Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-gray-200 bg-white p-1 shadow-xs">
            <button
              onClick={() => setViewMode("grid")}
              className={`rounded p-1.5 transition-colors ${viewMode === "grid" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"}`}
            >
              <Grid size={16} />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`rounded p-1.5 transition-colors ${viewMode === "list" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"}`}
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

      {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2].map((n) => (
            <div key={n} className="h-48 animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
      ) : filteredWidgets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <ClipboardList className="mx-auto mb-3 h-12 w-12 text-gray-300" />
          <h3 className="text-base font-semibold text-gray-900">No Contact Form widgets found</h3>
          <p className="mt-1 text-sm text-gray-500">Build a form to collect leads and messages from your website visitors.</p>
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
                widget={{ ...w, type: "contact_form" }}
                viewMode={viewMode}
                baseRoute="/dashboard/widgets/contact-form"
                onRename={(id, name) => contactFormApi.update(id, { name }).then(() => loadWidgets())}
                onToggleVisibility={(id, status) => contactFormApi.update(id, { status }).then(() => loadWidgets())}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {showCreateModal && (
        <CreateWidgetModal
          typeLabel="Contact Form"
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateWidget}
        />
      )}
    </div>
  );
}

export default ContactFormPage;