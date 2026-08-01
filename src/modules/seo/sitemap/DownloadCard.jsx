import { Download, FileCode2 } from "lucide-react";
import { downloadXML } from "../../../api/sitemap";

export default function DownloadCard({ result }) {
  if (!result) return null;

  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border border-cyan-100 bg-cyan-50/60 p-6 sm:flex-row">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-700 text-white">
          <FileCode2 size={20} />
        </span>
        <div>
          <p className="text-sm font-semibold text-gray-900">Your sitemap is ready</p>
          <p className="text-xs text-gray-500">{result.website_url}</p>
        </div>
      </div>

      <button
        onClick={downloadXML}
        className="flex items-center gap-2 rounded-xl bg-cyan-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-cyan-800"
      >
        <Download size={16} />
        Download sitemap.xml
      </button>
    </div>
  );
}
