import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Plus, Grid, List as ListIcon, Search } from "lucide-react";
import { cookieConsentApi } from "../api/cookieConsent";
import CreateWidgetModal from "../dashboard/components/CreateWidgetModal.jsx";
import WidgetCard from "../dashboard/components/WidgetCard.jsx";

export default function CookieConsentPage() {
  const navigate = useNavigate();
  const [widgets, setWidgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("grid");
  const [search, setSearch] = useState("");
  const [showCreateMenu, setShowCreateMenu] = useState(false);
  const [newWidgetName, setNewWidgetName] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [dropdownPosition, setDropdownPosition] = useState("bottom");
  const [showInstallModal, setShowInstallModal] = useState(null); // stores widget id

  useEffect(() => {
    fetchWidgets();
  }, []);

  const fetchWidgets = () => {
    setLoading(true);
    cookieConsentApi
      .list()
      .then((data) => setWidgets(data))
      .catch((err) => console.error("Failed to fetch Cookie Consent widgets", err))
      .finally(() => setLoading(false));
  };

  const handleCreate = async () => {
    if (!newWidgetName.trim()) return;
    setCreateLoading(true);
    try {
      const widget = await cookieConsentApi.create(newWidgetName);
      setShowCreateMenu(false);
      setNewWidgetName("");
      navigate(`/dashboard/widgets/cookie-consent/${widget.id}/edit`);
    } catch (err) {
      console.error(err);
      alert("Failed to create Cookie Consent widget");
    } finally {
      setCreateLoading(false);
    }
  };

  const handleDuplicate = async (e, id) => {
    e.stopPropagation();
    setActiveDropdown(null);
    try {
      await cookieConsentApi.duplicate(id);
      fetchWidgets();
    } catch (err) {
      console.error(err);
      alert("Failed to duplicate widget");
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    setActiveDropdown(null);
    if (!confirm("Are you sure you want to delete this widget?")) return;
    try {
      await cookieConsentApi.remove(id);
      fetchWidgets();
    } catch (err) {
      console.error(err);
      alert("Failed to delete widget");
    }
  };

  const handleToggleStatus = async (e, id) => {
    e.stopPropagation();
    setActiveDropdown(null);
    try {
      await cookieConsentApi.publish(id);
      fetchWidgets();
    } catch (err) {
      console.error(err);
      alert("Failed to change status");
    }
  };

  const handleRename = async (e, widget) => {
    e.stopPropagation();
    setActiveDropdown(null);
    const newName = prompt("Enter new widget name:", widget.name);
    if (!newName || newName.trim() === "" || newName === widget.name) return;
    
    try {
      await cookieConsentApi.update(widget.id, { name: newName });
      fetchWidgets();
    } catch (err) {
      console.error(err);
      alert("Failed to rename widget");
    }
  };

  const handleShareLink = (e, id) => {
    e.stopPropagation();
    setActiveDropdown(null);
    const url = `${window.location.origin}/dashboard/widgets/cookie-consent/${id}/edit`;
    navigator.clipboard.writeText(url);
    alert("Editor link copied to clipboard!");
  };

  const filteredWidgets = widgets.filter((w) =>
    w.name.toLowerCase().includes(search.toLowerCase())
  );

  const loadWidgets = fetchWidgets;

  return (
    <div className="mx-auto max-w-7xl p-6 md:p-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cookie Consent Widgets</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage cookie consent banners for your websites.
          </p>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowCreateMenu(true)}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Create Widget
          </button>
        </div>
      </div>

      {/* Filters and View Toggle */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search widgets..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white p-1">
          <button
            onClick={() => setViewMode("grid")}
            className={`rounded p-1.5 transition-colors ${
              viewMode === "grid" ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={`rounded p-1.5 transition-colors ${
              viewMode === "list" ? "bg-gray-100 text-gray-900" : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <ListIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-600 border-t-transparent"></div>
        </div>
      ) : filteredWidgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white py-24 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
            <Cookie className="h-8 w-8 text-emerald-600" />
          </div>
          <h3 className="mb-2 text-lg font-medium text-gray-900">No widgets found</h3>
          <p className="mb-6 max-w-sm text-gray-500">
            {search ? "Try adjusting your search terms." : "Get started by creating your first Cookie Consent widget."}
          </p>
          {!search && (
            <button
              onClick={() => setShowCreateMenu(true)}
              className="flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Create Widget
            </button>
          )}
        </div>
      ) : (

        <div className={viewMode === "grid" ? "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-4"}>
          {filteredWidgets.map((w) => (
            <WidgetCard
              key={w.id}
              widget={{ ...w, type: "cookie_consent" }}
              viewMode={viewMode}
              baseRoute="/dashboard/widgets/cookie-consent"
              onRename={(id, name) => cookieConsentApi.update(id, { name }).then(() => loadWidgets())}
              onToggleVisibility={(id, status) => cookieConsentApi.publish(id).then(() => loadWidgets())}
              onDelete={(id) => cookieConsentApi.remove(id).then(() => loadWidgets())}
              onDuplicate={(id) => cookieConsentApi.duplicate(id).then(() => loadWidgets())}
            />
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateMenu && (
        <CreateWidgetModal
          typeLabel="Cookie Consent"
          onClose={() => setShowCreateMenu(false)}
          onCreate={async (name) => {
            setCreateLoading(true);
            try {
              const widget = await cookieConsentApi.create(name);
              setShowCreateMenu(false);
              navigate(`/dashboard/widgets/cookie-consent/${widget.id}/edit`);
            } catch (err) {
              console.error(err);
              alert("Failed to create Cookie Consent widget");
            } finally {
              setCreateLoading(false);
            }
          }}
        />
      )}
    </div>
  );
}
