import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Star,
  MapPin,
  QrCode,
  Pencil,
  ClipboardList,
  Inbox,
} from "lucide-react";
import WidgetCardMenu from "./WidgetCardMenu.jsx";

const STATUS_STYLES = {
  draft: "bg-gray-100 text-gray-600",
  published: "bg-primary-50 text-primary-700",
  deactivated: "bg-red-50 text-red-600",
};

const STATUS_LABELS = {
  draft: "draft",
  published: "published",
  deactivated: "hidden from website",
};

function WidgetCard({
  widget,
  onRename,
  onToggleVisibility,
  onDelete,
  onDuplicate,
}) {
  const statusStyle = STATUS_STYLES[widget.status] || STATUS_STYLES.draft;
  const statusLabel = STATUS_LABELS[widget.status] || widget.status;

  const Icon =
    widget.type === "google_maps"
      ? MapPin
      : widget.type === "qr_code"
      ? QrCode
      : widget.type === "form_builder"
      ? ClipboardList
      : Star;

  const createdDate = new Date(widget.created_at).toLocaleDateString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    }
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-sm">
          <Icon size={18} />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-900">
              {widget.name}
            </span>

            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${statusStyle}`}
            >
              {statusLabel}
            </span>
          </div>

          <p className="text-sm text-gray-500">
            Created {createdDate}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {widget.type === "form_builder" && (
          <Link
            to={`/dashboard/widgets/${widget.id}/submissions`}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-primary-300 hover:text-primary-700"
          >
            <Inbox size={14} />
            Submissions
          </Link>
        )}

        <Link
          to={`/dashboard/widgets/${widget.id}/edit`}
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          <Pencil size={14} />
          Edit
        </Link>

        <WidgetCardMenu
          widget={widget}
          onRename={(name) => onRename(widget.id, name)}
          onToggleVisibility={(status) =>
            onToggleVisibility(widget.id, status)
          }
          onDelete={() => onDelete(widget.id)}
          onDuplicate={() => onDuplicate(widget.id)}
        />
      </div>
    </motion.div>
  );
}

export default WidgetCard;