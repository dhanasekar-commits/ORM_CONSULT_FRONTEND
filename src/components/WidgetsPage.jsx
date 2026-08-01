import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, PackageOpen } from "lucide-react";
import { widgetsApi } from "../api/widgets.js";
import WidgetCard from "../dashboard/components/WidgetCard.jsx";
import CreateWidgetModal from "../dashboard/components/CreateWidgetModal.jsx";

// WidgetsPage now serves both Google Reviews and Google Maps widgets. The
// backend's Widget model already had a `type` discriminator column that only
// "google_reviews" used — this reuses that same column/table instead of
// building a parallel Maps-specific data model. `type` defaults to
// "google_reviews" so /dashboard (no type) keeps its original behavior.
const TYPE_LABELS = {
  google_reviews: "Google Reviews",
  google_maps: "Google Maps",
};

function WidgetsPage({ type = "google_reviews" }) {
  const navigate = useNavigate();
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const typeLabel = TYPE_LABELS[type] || type;

  useEffect(() => {
    loadWidgets();
  }, [type]);

  async function loadWidgets() {
    setLoading(true);
    try {
      const data = await widgetsApi.list();
      setWidgets(data.filter((w) => (w.type || "google_reviews") === type));
      setError("");
    } catch (err) {
      setError("Could not load your widgets. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(name) {
    const widget = await widgetsApi.create({ name, type });
    setShowCreateModal(false);
    navigate(`/dashboard/widgets/${widget.id}/edit`);
  }

  async function handleRename(id, name) {
    const updated = await widgetsApi.update(id, { name });
    setWidgets((prev) => prev.map((w) => (w.id === id ? updated : w)));
  }

  async function handleToggleVisibility(id, status) {
    const updated = await widgetsApi.update(id, { status });
    setWidgets((prev) => prev.map((w) => (w.id === id ? updated : w)));
  }

  async function handleDelete(id) {
    await widgetsApi.remove(id);
    setWidgets((prev) => prev.filter((w) => w.id !== id));
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">{typeLabel} Widgets</h1>
          <p className="text-sm text-gray-500">{widgets.length} widget{widgets.length !== 1 ? "s" : ""}</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="gradient-btn flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm"
        >
          <Plus size={15} /> Create Widget
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">Loading widgets…</p>
      ) : widgets.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-gray-200 bg-white p-12 text-center"
        >
          <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
            <PackageOpen size={24} />
          </span>
          <p className="mb-4 text-gray-500">You haven't created any {typeLabel} widgets yet.</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="gradient-btn inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm"
          >
            <Plus size={15} /> Create your first widget
          </button>
        </motion.div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {widgets.map((w) => (
              <WidgetCard
                key={w.id}
                widget={w}
                onRename={handleRename}
                onToggleVisibility={handleToggleVisibility}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      {showCreateModal && (
        <CreateWidgetModal
          typeLabel={typeLabel}
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}

export default WidgetsPage;
