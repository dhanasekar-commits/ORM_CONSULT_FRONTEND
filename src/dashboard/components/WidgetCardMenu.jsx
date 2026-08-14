import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MoreVertical, Code2, Pencil, Eye, EyeOff, Copy, Trash2, X } from "lucide-react";
import EmbedCodeBox from "../editor/EmbedCodeBox.jsx";

function WidgetCardMenu({ widget, onRename, onToggleVisibility, onDelete, onDuplicate, menuId, triggerEmbedDirectly, onEmbedClosed }) {
  const [open, setOpen] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);
  const [showRename, setShowRename] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [renameValue, setRenameValue] = useState(widget.name);
  const [busy, setBusy] = useState(false);

  // Sync external embed trigger
  useEffect(() => {
    if (triggerEmbedDirectly) {
      setShowEmbed(true);
    }
  }, [triggerEmbedDirectly]);

  const isHidden = widget.status === "deactivated";

  async function submitRename(e) {
    e.preventDefault();
    if (!renameValue.trim() || renameValue === widget.name) {
      setShowRename(false);
      return;
    }
    setBusy(true);
    try {
      await onRename(renameValue.trim());
      setShowRename(false);
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleVisibility() {
    setOpen(false);
    setBusy(true);
    try {
      await onToggleVisibility(isHidden ? "published" : "deactivated");
    } finally {
      setBusy(false);
    }
  }

  async function handleDuplicate() {
    setOpen(false);
    setBusy(true);
    try {
      await onDuplicate();
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    setBusy(true);
    try {
      await onDelete();
    } finally {
      setBusy(false);
      setShowDeleteConfirm(false);
    }
  }

  return (
    <div className="relative">
      <button
        id={menuId}
        onClick={() => setOpen((o) => !o)}
        className="rounded-lg border border-gray-200 p-2.5 text-gray-500 transition-colors hover:border-gray-300 hover:bg-gray-50"
        aria-label="Widget actions"
      >
        <MoreVertical size={16} />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.15 }}
              className="absolute right-0 top-11 z-20 w-60 overflow-hidden rounded-xl border border-gray-100 bg-white py-1.5 shadow-xl"
            >
              <button
                onClick={() => { setOpen(false); setShowEmbed(true); }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
              >
                <Code2 size={15} className="text-gray-400" /> Embed Code
              </button>

              <button
                onClick={() => { setOpen(false); setShowRename(true); }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50"
              >
                <Pencil size={15} className="text-gray-400" /> Rename widget
              </button>

              <button
                onClick={handleToggleVisibility}
                disabled={busy}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                {isHidden ? <Eye size={15} className="text-gray-400" /> : <EyeOff size={15} className="text-gray-400" />}
                {isHidden ? "Show on Website" : "Hide from Website"}
              </button>

              <button
                onClick={handleDuplicate}
                disabled={busy}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                <Copy size={15} className="text-gray-400" /> Duplicate widget
              </button>

              <div className="my-1 border-t border-gray-100" />

              <button
                onClick={() => { setOpen(false); setShowDeleteConfirm(true); }}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 size={15} /> Delete Widget
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showEmbed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
            onClick={() => {
              setShowEmbed(false);
              if (onEmbedClosed) onEmbedClosed();
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="glass-card w-full max-w-lg rounded-2xl p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="font-semibold text-gray-900">Embed code</p>
                <button 
                  onClick={() => {
                    setShowEmbed(false);
                    if (onEmbedClosed) onEmbedClosed();
                  }} 
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={18} />
                </button>
              </div>
              {widget.status === "published" ? (
                <EmbedCodeBox widget={widget} />
              ) : (
                <p className="text-sm text-gray-500">
                  Publish this widget first to get its embed code.
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showRename && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setShowRename(false)}
          >
            <motion.form
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              onSubmit={submitRename}
              className="glass-card w-full max-w-sm rounded-2xl p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="mb-3 font-semibold text-gray-900">Rename widget</p>
              <input
                type="text"
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                autoFocus
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRename(false)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="gradient-btn rounded-lg px-3 py-1.5 text-sm disabled:opacity-60"
                >
                  Save
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
            onClick={() => setShowDeleteConfirm(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="glass-card w-full max-w-sm rounded-2xl p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="mb-2 font-semibold text-gray-900">Delete "{widget.name}"?</p>
              <p className="mb-4 text-sm text-gray-500">
                This can't be undone. If it's published, the embed on any site using it will stop working.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={busy}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {busy ? "Deleting…" : "Delete"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default WidgetCardMenu;
