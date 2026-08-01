import { CheckCircle2, XCircle } from "lucide-react";

const PRIORITY_BAR = {
  "1.0": "bg-cyan-700", "0.9": "bg-cyan-700", "0.8": "bg-cyan-600",
  "0.7": "bg-cyan-500", "0.6": "bg-cyan-400", "0.5": "bg-cyan-300",
};

export default function SitemapTable({ result }) {
  if (!result) return null;
  const urls = result.urls || [];

  return (
    <div className="mt-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <h3 className="text-sm font-semibold text-gray-900">Discovered pages</h3>
        <span className="text-xs text-gray-400">{urls.length} URLs</span>
      </div>

      <div className="max-h-[420px] overflow-y-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-50 text-xs uppercase tracking-wide text-gray-400">
            <tr>
              <th className="px-5 py-3 text-left font-medium">Page</th>
              <th className="px-5 py-3 text-left font-medium">Priority</th>
              <th className="px-5 py-3 text-left font-medium">Last Modified</th>
              <th className="px-5 py-3 text-left font-medium">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {urls.map((item, index) => (
              <tr key={index} className="hover:bg-gray-50/60">
                <td className="max-w-md px-5 py-3">
                  <p className="truncate font-medium text-gray-800" title={item.page_url}>
                    {item.title || item.page_url}
                  </p>
                  <p className="truncate text-xs text-gray-400">{item.page_url}</p>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className={`h-1.5 w-10 rounded-full ${PRIORITY_BAR[item.priority] || "bg-gray-200"}`} />
                    <span className="text-xs text-gray-500">{item.priority}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-xs text-gray-500">{item.lastmod}</td>
                <td className="px-5 py-3">
                  {item.is_broken ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600">
                      <XCircle size={13} /> {item.status_code || "Broken"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
                      <CheckCircle2 size={13} /> {item.status_code || "OK"}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
