import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Plus, Search, Grid, List as ListIcon, MoreVertical, Copy,
  Trash2, Code, Link, Edit2, Eye, EyeOff, Info, X,
  Calculator, TrendingUp, Activity, Package, Percent,
} from "lucide-react";
import { calculatorApi } from "../../api/calculator";

const TYPE_META = {
  emi: {
    label: "EMI Calculator",
    icon: TrendingUp,
    color: "from-blue-500 to-blue-700",
    bg: "bg-blue-50",
    text: "text-blue-700",
    desc: "Finance & Banking",
  },
  bmi: {
    label: "BMI Calculator",
    icon: Activity,
    color: "from-emerald-500 to-emerald-700",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    desc: "Healthcare & Fitness",
  },
  shipping: {
    label: "Shipping Calculator",
    icon: Package,
    color: "from-orange-500 to-orange-700",
    bg: "bg-orange-50",
    text: "text-orange-700",
    desc: "Logistics & E-commerce",
  },
  gst: {
    label: "GST Calculator",
    icon: Percent,
    color: "from-purple-500 to-purple-700",
    bg: "bg-purple-50",
    text: "text-purple-700",
    desc: "Tax & Compliance",
  },
};

export default function CalculatorPage() {
  const navigate = useNavigate();
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState("emi");
  const [createLoading, setCreateLoading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState("bottom");
  const [showInstallModal, setShowInstallModal] = useState(null);

  useEffect(() => { fetchWidgets(); }, []);

  const fetchWidgets = () => {
    setLoading(true);
    calculatorApi
      .list()
      .then((data) => setWidgets(data))
      .catch((err) => console.error("Failed to fetch calculators", err))
      .finally(() => setLoading(false));
  };

  const handleCreate = async () => {
    if (!newName.trim()) return;
    setCreateLoading(true);
    try {
      const w = await calculatorApi.create(newName.trim(), newType);
      setShowCreateModal(false);
      setNewName("");
      setNewType("emi");
      navigate(`/dashboard/widgets/calculator/${w.id}/edit`);
    } catch (err) {
      console.error(err);
      alert("Failed to create widget");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    setActiveDropdown(null);
    if (!window.confirm("Delete this calculator widget?")) return;
    try {
      await calculatorApi.remove(id);
      fetchWidgets();
    } catch (err) {
      alert("Failed to delete widget");
    }
  };

  const handleDuplicate = async (e, id) => {
    e.stopPropagation();
    setActiveDropdown(null);
    try {
      await calculatorApi.duplicate(id);
      fetchWidgets();
    } catch (err) {
      alert("Failed to duplicate widget");
    }
  };

  const handleTogglePublish = async (e, id) => {
    e.stopPropagation();
    setActiveDropdown(null);
    try {
      await calculatorApi.publish(id);
      fetchWidgets();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleRename = async (e, widget) => {
    e.stopPropagation();
    setActiveDropdown(null);
    const n = prompt("New widget name:", widget.name);
    if (!n || n.trim() === "" || n === widget.name) return;
    try {
      await calculatorApi.update(widget.id, { name: n.trim() });
      fetchWidgets();
    } catch (err) {
      alert("Failed to rename");
    }
  };

  const handleShareLink = (e, id) => {
    e.stopPropagation();
    setActiveDropdown(null);
    const url = `${window.location.origin}/dashboard/widgets/calculator/${id}/edit`;
    navigator.clipboard.writeText(url);
    alert("Editor link copied!");
  };

  const filtered = widgets.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl p-6 md:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calculator Widgets</h1>
          <p className="mt-1 text-sm text-gray-500">
            EMI, BMI, Shipping, and GST calculators — embed anywhere.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 transition-colors"
        >
          <Plus className="h-4 w-4" /> Create Widget
        </button>
      </div>

      {/* Toolbar */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search calculators..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={`rounded p-1.5 transition-colors ${viewMode === "grid" ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`rounded p-1.5 transition-colors ${viewMode === "list" ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
          >
            <ListIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Widget List */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white py-24 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <Calculator className="h-8 w-8 text-emerald-600" />
          </div>
          <h3 className="mb-2 text-lg font-medium text-gray-900">
            {search ? "No calculators match your search" : "No calculator widgets yet"}
          </h3>
          <p className="mb-6 max-w-sm text-gray-500">
            {search ? "Try a different search term." : "Create your first calculator widget to embed on your website."}
          </p>
          {!search && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" /> Create Widget
            </button>
          )}
        </div>
      ) : (
        <div className={viewMode === "grid"
          ? "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          : "flex flex-col gap-4"
        }>
          {filtered.map((widget) => {
            const meta = TYPE_META[widget.calculator_type] || TYPE_META.emi;
            const Icon = meta.icon;
            return (
              <div
                key={widget.id}
                onClick={() => navigate(`/dashboard/widgets/calculator/${widget.id}/edit`)}
                className={`group relative cursor-pointer rounded-xl border border-gray-200 bg-white transition-all hover:border-emerald-500 hover:shadow-lg ${viewMode === "list" ? "flex items-center p-4" : "flex flex-col"}`}
              >
                {/* Thumbnail */}
                {viewMode === "grid" && (
                  <div className={`relative aspect-video w-full overflow-hidden rounded-t-xl ${meta.bg} flex flex-col items-center justify-center border-b border-gray-100`}>
                    <div className={`bg-gradient-to-br ${meta.color} rounded-full p-4`}>
                      <Icon className="h-10 w-10 text-white" />
                    </div>
                    <span className={`mt-2 text-xs font-medium ${meta.text}`}>{meta.desc}</span>
                  </div>
                )}

                {viewMode === "list" && (
                  <div className={`mr-4 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${meta.color}`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                )}

                <div className={`flex flex-1 items-start justify-between ${viewMode === "grid" ? "p-4" : ""}`}>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-gray-900">{widget.name}</h3>
                    <p className="mt-0.5 text-xs text-gray-500">{meta.label}</p>
                    {viewMode === "grid" && (
                      <div className="mt-3 flex items-center gap-3 text-xs text-gray-400">
                        <span className="font-medium">{widget.views}</span> views
                        <span className={`rounded-full px-2 py-0.5 font-medium ${widget.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                          {widget.status}
                        </span>
                      </div>
                    )}
                  </div>
                  {viewMode === "list" && (
                    <>
                      <span className="mr-3 text-xs text-gray-400">
                        <span className="font-medium">{widget.views}</span> views
                      </span>
                      <span className={`mr-3 rounded-full px-2.5 py-1 text-xs font-medium ${widget.status === "published" ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
                        {widget.status}
                      </span>
                    </>
                  )}

                  {/* Three-dot menu */}
                  <div className={`${viewMode === "list" ? "" : "mt-0"} relative`}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        const rect = e.currentTarget.getBoundingClientRect();
                        setDropdownPosition(window.innerHeight - rect.bottom < 300 ? "top" : "bottom");
                        setActiveDropdown(activeDropdown === widget.id ? null : widget.id);
                      }}
                      className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                    >
                      <MoreVertical className="h-5 w-5" />
                    </button>

                    {activeDropdown === widget.id && (
                      <>
                        <div className="fixed inset-0 z-10" onClick={(e) => { e.stopPropagation(); setActiveDropdown(null); }} />
                        <div className={`absolute right-0 z-20 w-52 rounded-lg border border-gray-200 bg-white py-1 shadow-lg ${dropdownPosition === "top" ? "bottom-full mb-1" : "top-full mt-1"}`}>
                          <button onClick={(e) => { e.stopPropagation(); setActiveDropdown(null); setShowInstallModal(widget.id); }} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                            <Code className="h-4 w-4" /> Embed Code
                          </button>
                          <button onClick={(e) => handleShareLink(e, widget.id)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                            <Link className="h-4 w-4" /> Share by Link
                          </button>
                          <div className="my-1 border-t border-gray-100" />
                          <button onClick={(e) => handleDuplicate(e, widget.id)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                            <Copy className="h-4 w-4" /> Duplicate
                          </button>
                          <button onClick={(e) => handleRename(e, widget)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                            <Edit2 className="h-4 w-4" /> Rename
                          </button>
                          <button onClick={(e) => handleTogglePublish(e, widget.id)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">
                            {widget.status === "published"
                              ? <><EyeOff className="h-4 w-4" /> Hide from Website</>
                              : <><Eye className="h-4 w-4" /> Show on Website</>}
                          </button>
                          <div className="my-1 border-t border-gray-100" />
                          <button onClick={(e) => handleDelete(e, widget.id)} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50">
                            <Trash2 className="h-4 w-4" /> Delete Widget
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-lg font-bold text-gray-900">Create Calculator Widget</h2>
              <button onClick={() => { setShowCreateModal(false); setNewName(""); setNewType("emi"); }} className="rounded-full p-2 text-gray-400 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Widget Name</label>
                <input
                  type="text"
                  placeholder="e.g. Home Loan EMI"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  className="w-full rounded-lg border border-gray-300 p-2.5 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  autoFocus
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">Calculator Type</label>
                <div className="grid grid-cols-2 gap-3">
                  {Object.entries(TYPE_META).map(([type, meta]) => {
                    const Icon = meta.icon;
                    return (
                      <button
                        key={type}
                        onClick={() => setNewType(type)}
                        className={`flex items-center gap-3 rounded-xl border-2 p-3 transition-all text-left ${newType === type ? "border-emerald-500 bg-emerald-50" : "border-gray-200 hover:border-gray-300"}`}
                      >
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${meta.color}`}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">{meta.label}</p>
                          <p className="text-xs text-gray-500">{meta.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button onClick={() => { setShowCreateModal(false); setNewName(""); setNewType("emi"); }} className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg" disabled={createLoading}>
                  Cancel
                </button>
                <button
                  onClick={handleCreate}
                  disabled={!newName.trim() || createLoading}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                >
                  {createLoading ? "Creating..." : "Create & Edit"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Install Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <h2 className="text-lg font-bold text-gray-900">Install Calculator Widget</h2>
              <button onClick={() => setShowInstallModal(null)} className="rounded-full p-2 text-gray-400 hover:bg-gray-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="mb-5 rounded-lg bg-blue-50 p-4 flex gap-3 text-blue-800">
                <Info className="h-5 w-5 shrink-0 mt-0.5" />
                <p className="text-sm">Add this snippet to the <code>&lt;head&gt;</code> or before the closing <code>&lt;/body&gt;</code> tag of your page.</p>
              </div>
              <div className="relative mb-5">
                <div className="absolute right-2 top-2">
                  <button
                    onClick={() => {
                      const code = `<script src="${import.meta.env.VITE_API_BASE_URL || window.location.origin}/embed/calculator.js" data-widget-id="${showInstallModal}"></script>`;
                      navigator.clipboard.writeText(code);
                      alert("Copied!");
                    }}
                    className="flex items-center gap-1.5 rounded bg-gray-700/50 px-3 py-1.5 text-xs font-medium text-white hover:bg-gray-700 transition-colors"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-gray-900 p-6 text-sm text-gray-300 font-mono">
{`<!-- ORM Consult Calculator Widget -->
<script
  src="${import.meta.env.VITE_API_BASE_URL || window.location.origin}/embed/calculator.js"
  data-widget-id="${showInstallModal}">
</script>`}
                </pre>
              </div>
              <div className="flex justify-end">
                <button onClick={() => setShowInstallModal(null)} className="rounded-lg bg-gray-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-gray-800">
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
