import { useState } from "react";
import { FileText, AlertTriangle, SkipForward, ImageIcon, ExternalLink, Clock } from "lucide-react";
import SitemapDetailModal from "./SitemapDetailModal";

// Redesigned as a single horizontal "stat strip" with left-accent icons
// instead of the previous generic grid-of-cards look.
// `detailKey` points at the matching *_urls array the backend now returns
// alongside each count -- present only on the stats that are clickable.
const STAT_DEFS = [
  { key: "pages_indexed", label: "Pages Indexed", icon: FileText, tone: "text-cyan-700 bg-cyan-50", detailKey: "pages_indexed_urls" },
  { key: "broken_links", label: "Broken Links", icon: AlertTriangle, tone: "text-red-600 bg-red-50", detailKey: "broken_links_urls" },
  { key: "pages_skipped", label: "Pages Skipped", icon: SkipForward, tone: "text-amber-600 bg-amber-50", detailKey: "pages_skipped_urls" },
  { key: "images_found", label: "Images Found", icon: ImageIcon, tone: "text-emerald-600 bg-emerald-50" },
  { key: "external_links", label: "External Links", icon: ExternalLink, tone: "text-blue-600 bg-blue-50", detailKey: "external_links_urls" },
  { key: "crawl_time", label: "Crawl Time (s)", icon: Clock, tone: "text-gray-600 bg-gray-100" },
];

export default function SitemapSummary({ result }) {
  // Holds { label, urls } for whichever stat card was clicked, null when
  // the drill-down modal is closed.
  const [activeStat, setActiveStat] = useState(null);

  if (!result) return null;

  return (
    <>
      <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {STAT_DEFS.map(({ key, label, icon: Icon, tone, detailKey }) => {
          const clickable = Boolean(detailKey);
          return (
            <div
              key={key}
              onClick={clickable ? () => setActiveStat({ label, urls: result[detailKey] || [] }) : undefined}
              className={`rounded-2xl border border-gray-100 bg-white p-4 shadow-sm ${
                clickable ? "cursor-pointer transition hover:border-cyan-200 hover:shadow-md" : ""
              }`}
            >
              <span className={`mb-3 inline-flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
                <Icon size={16} />
              </span>
              <p className="text-2xl font-bold text-gray-900">
                {key === "crawl_time" ? Number(result[key] ?? 0).toFixed(1) : result[key] ?? 0}
              </p>
              <p className="text-xs font-medium text-gray-500">{label}</p>
            </div>
          );
        })}
      </div>

      {activeStat && (
        <SitemapDetailModal
          title={activeStat.label}
          urls={activeStat.urls}
          onClose={() => setActiveStat(null)}
        />
      )}
    </>
  );
}