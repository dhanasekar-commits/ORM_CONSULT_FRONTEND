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
import { formBuilderApi } from "../api/formBuilder.js";
import CreateWidgetModal from "../dashboard/components/CreateWidgetModal.jsx";
import WidgetCard from "../dashboard/components/WidgetCard.jsx";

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
        style={{ backgroundColor: button.backgroundColor || "#008000" }}
      />
    </div>
  );
}

function FormBuilderPage() {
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
      const data = await formBuilderApi.list();
      setWidgets(data || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Could not load Form Builder widgets. Please ensure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(name) {
    if (!name.trim()) return;
    setCreating(true);
    try {
      const created = await formBuilderApi.create(name.trim());
      navigate(`/dashboard/widgets/form-builder/${created.id}/edit`);
    } catch (err) {
      console.error(err);
      setError("Failed to create widget.");
      setCreating(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this widget?")) return;
    try {
      await formBuilderApi.remove(id);
      setWidgets((prev) => prev.filter((w) => w.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete widget.");
    }
  }

  async function handleDuplicate(id) {
    try {
      await formBuilderApi.duplicate(id);
      loadWidgets();
    } catch (err) {
      console.error(err);
      alert("Failed to duplicate widget.");
    }
  }

  const filteredWidgets = widgets.filter((w) =>
    w.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Form Builder</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create powerful, custom forms to collect leads, feedback, and more.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="gradient-btn flex items-center gap-2 rounded-lg px-4 py-2"
        >
          <Plus size={18} />
          Create Form
        </button>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search forms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-4 outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
          />
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-white p-1 shadow-sm border border-gray-100">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === "grid" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <Grid size={18} />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`p-1.5 rounded-md transition-colors ${
              viewMode === "list" ? "bg-gray-100 text-gray-900" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <ListIcon size={18} />
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 rounded-lg bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
        </div>
      ) : filteredWidgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white py-16">
          <div className="mb-4 rounded-full bg-primary-50 p-4">
            <ClipboardList className="text-primary-600" size={32} />
          </div>
          <h3 className="mb-1 text-lg font-medium text-gray-900">No forms found</h3>
          <p className="mb-6 text-sm text-gray-500">
            {searchQuery ? "Try adjusting your search." : "Create your first form to get started."}
          </p>
          {!searchQuery && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="gradient-btn flex items-center gap-2 rounded-lg px-4 py-2"
            >
              <Plus size={18} />
              Create Form
            </button>
          )}
        </div>
      ) : (
        <div className={viewMode === "grid" ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-4"}>
          <AnimatePresence>
            {filteredWidgets.map((w) => (
              <WidgetCard
                key={w.id}
                widget={{ ...w, type: "form_builder" }}
                viewMode={viewMode}
                baseRoute="/dashboard/widgets/form-builder"
                onRename={(id, name) => formBuilderApi.update(id, { name }).then(() => loadWidgets())}
                onToggleVisibility={(id, status) => formBuilderApi.update(id, { status }).then(() => loadWidgets())}
                onDelete={handleDelete}
                onDuplicate={handleDuplicate}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {showCreateModal && (
        <CreateWidgetModal
          typeLabel="Form Builder"
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}

export default FormBuilderPage;
