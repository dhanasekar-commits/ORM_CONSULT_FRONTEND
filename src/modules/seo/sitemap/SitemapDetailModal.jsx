import { X, ExternalLink } from "lucide-react";

// Drill-down modal opened by clicking a stat card in SitemapSummary (Pages
// Indexed / Broken Links / Pages Skipped / External Links). Same modal shell
// convention as dashboard/components/CreateWidgetModal.jsx -- fixed overlay,
// white rounded card, close via backdrop or the X/Close button.
export default function SitemapDetailModal({ title, urls = [], onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-2xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
            <p className="text-xs text-gray-400">
              {urls.length} link{urls.length === 1 ? "" : "s"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-4">
          {urls.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-400">Nothing to show here.</p>
          ) : (
            <ul className="space-y-2">
              {urls.map((link, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 rounded-lg border border-gray-100 px-3 py-2"
                >
                  <ExternalLink
  size={13}
  className="mt-0.5 shrink-0 text-gray-300"
/>

<a
  href={link}
  target="_blank"
  rel="noopener noreferrer"
  className="break-all text-sm text-cyan-700 hover:underline"
>
  {link}
</a>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex justify-end border-t border-gray-100 px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}