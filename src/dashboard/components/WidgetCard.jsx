import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getWidgetConfig } from "./WidgetCategoryConfig.jsx";
import WidgetCardMenu from "./WidgetCardMenu.jsx";
import { Code2, Pencil } from "lucide-react";
import { useState } from "react";

function WidgetCard({
  widget,
  viewMode = "list",
  baseRoute,
  onRename,
  onToggleVisibility,
  onDelete,
  onDuplicate,
}) {
  const navigate = useNavigate();
  const config = getWidgetConfig(widget.type);
  const Icon = config.icon;
  const status = config.getStatus(widget);
  const summary = config.getSummary(widget);
  const metadata = config.getMetadata(widget);
  const [showEmbed, setShowEmbed] = useState(false);

  // Status Styling
  let statusBadgeStyle = "bg-gray-100 text-gray-600";
  let statusDotStyle = "bg-gray-400";
  let statusLabel = "Draft";

  if (status === "open") {
    statusBadgeStyle = "bg-emerald-50 text-emerald-700";
    statusDotStyle = "bg-emerald-500";
    statusLabel = "Open";
  } else if (status === "closed") {
    statusBadgeStyle = "bg-red-50 text-red-600";
    statusDotStyle = "bg-red-500";
    statusLabel = "Closed";
  } else if (status === "published" || status === "active") {
    statusBadgeStyle = "bg-emerald-50 text-emerald-700";
    statusDotStyle = "bg-emerald-500";
    statusLabel = "Active";
  } else if (status === "deactivated" || status === "inactive") {
    statusBadgeStyle = "bg-gray-100 text-gray-600";
    statusDotStyle = "bg-gray-400";
    statusLabel = "Inactive";
  }

  // Base route fallback for edit links (e.g. /dashboard/widgets/:id/edit or /dashboard/widgets/business-hours/:id/edit)
  const defaultRoute = baseRoute || `/dashboard/widgets/${widget.type === 'business_hours' ? 'business-hours' : widget.type === 'social_icons' ? 'social-icons' : ''}`;
  const editLink = `${defaultRoute.replace(/\/$/, '')}/${widget.id}/edit`;

  if (viewMode === "grid") {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="flex flex-col rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md overflow-hidden"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between p-5 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-600 border border-gray-100">
              <Icon size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                {config.label}
              </p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadgeStyle}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${statusDotStyle}`} />
                  {statusLabel}
                </span>
              </div>
            </div>
          </div>
          <WidgetCardMenu
            widget={widget}
            onRename={(name) => onRename(widget.id, name)}
            onToggleVisibility={(status) => onToggleVisibility(widget.id, status)}
            onDelete={() => onDelete(widget.id)}
            onDuplicate={() => onDuplicate && onDuplicate(widget.id)}
            onOpenEmbed={() => setShowEmbed(true)}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 px-5 py-2">
          <Link to={editLink} className="text-base font-bold text-gray-900 hover:text-emerald-600 transition-colors line-clamp-1">
            {widget.name}
          </Link>
          <p className="mt-1.5 text-sm font-medium text-gray-800 line-clamp-1">{summary}</p>
          <p className="mt-1 text-xs text-gray-500 line-clamp-1">{metadata}</p>
        </div>

        {/* Footer Actions */}
        <div className="mt-4 flex items-center justify-between border-t border-gray-100 bg-gray-50/50 p-4">
          <Link
            to={editLink}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50 w-full mr-2"
          >
            <Pencil size={14} className="text-gray-400" />
            Edit
          </Link>
          <button
            onClick={() => {
              // Since the EmbedCodeBox expects the menu state, we simulate it or pass a prop to menu.
              // We added onOpenEmbed to WidgetCardMenu for this purpose.
              document.getElementById(`embed-btn-${widget.id}`)?.click();
            }}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-600 w-full ml-2"
          >
            <Code2 size={14} />
            Embed
          </button>
          
          {/* Hidden button to trigger embed modal via Menu */}
          <div className="hidden">
            <WidgetCardMenu
               id={`embed-btn-${widget.id}`}
               widget={widget}
               triggerEmbedDirectly={showEmbed}
               onEmbedClosed={() => setShowEmbed(false)}
            />
          </div>
        </div>
      </motion.div>
    );
  }

  // LIST VIEW (Horizontal)
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md overflow-hidden gap-4"
    >
      <div className="flex items-center gap-5 flex-1 min-w-0">
        {/* Left: Icon & Category */}
        <div className="flex items-center gap-3 w-48 shrink-0 border-r border-gray-100 pr-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-600 border border-gray-100">
            <Icon size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 truncate">
              {config.label}
            </p>
            <span className={`mt-0.5 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ${statusBadgeStyle}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${statusDotStyle}`} />
              {statusLabel}
            </span>
          </div>
        </div>

        {/* Middle: Content */}
        <div className="flex-1 min-w-0 py-1">
          <Link to={editLink} className="text-[15px] font-bold text-gray-900 hover:text-emerald-600 transition-colors truncate block">
            {widget.name}
          </Link>
          <div className="mt-1 flex items-center gap-2 text-xs">
            <span className="font-medium text-gray-800 truncate">{summary}</span>
            <span className="text-gray-300">•</span>
            <span className="text-gray-500 truncate">{metadata}</span>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0 pl-4 border-l border-gray-100">
        <Link
          to={editLink}
          className="flex items-center justify-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
        >
          <Pencil size={13} className="text-gray-400" />
          Edit
        </Link>
        <button
          onClick={() => {
            document.getElementById(`embed-btn-list-${widget.id}`)?.click();
          }}
          className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-600"
        >
          <Code2 size={13} />
          Embed
        </button>

        <div className="ml-1">
          <WidgetCardMenu
            widget={widget}
            onRename={(name) => onRename(widget.id, name)}
            onToggleVisibility={(status) => onToggleVisibility(widget.id, status)}
            onDelete={() => onDelete(widget.id)}
            onDuplicate={() => onDuplicate && onDuplicate(widget.id)}
            menuId={`embed-btn-list-${widget.id}`}
          />
        </div>
      </div>
    </motion.div>
  );
}

export default WidgetCard;