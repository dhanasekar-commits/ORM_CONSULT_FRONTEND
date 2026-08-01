import { useState } from "react";
import { Link as LinkIcon, ShieldCheck, Zap } from "lucide-react";
import { generateSitemapAPI } from "../../../api/sitemap";

import SitemapSummary from "./SitemapSummary";
import SitemapTable from "./SitemapTable";
import DownloadCard from "./DownloadCard";
import CrawlVisualization from "./CrawlVisualization";

// Redesigned as a self-contained module page (not a full-bleed marketing
// section like the original standalone app) since this now lives inside the
// dashboard shell, next to Widgets. Same handleGenerate logic as before --
// just a new look, an inline error banner instead of window.alert(), and the
// staged CrawlVisualization shown while the request is in flight.
export default function SitemapPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function handleGenerate() {
    if (!url.trim()) {
      setError("Please enter a website URL.");
      return;
    }

    setError("");
    setLoading(true);
    setResult(null);

    try {
      const data = await generateSitemapAPI(url);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Failed to generate sitemap.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-900">XML Sitemap Generator</h1>
        <p className="text-sm text-gray-500">
          Crawl a site, catch broken links, and get a search-engine-ready sitemap.xml.
        </p>
      </div>

      {/* URL input card */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <label className="mb-2 block text-sm font-semibold text-gray-900">Website URL</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !loading && handleGenerate()}
            className="h-12 flex-1 rounded-xl border border-gray-200 px-4 text-sm focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
          />
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="flex h-12 items-center justify-center gap-2 rounded-xl bg-cyan-700 px-6 text-sm font-semibold text-white transition hover:bg-cyan-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Zap size={16} />
            {loading ? "Crawling…" : "Generate Sitemap"}
          </button>
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
        )}

        <div className="mt-5 flex flex-wrap gap-5 text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <LinkIcon size={13} /> Follows internal links automatically
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={13} /> Flags broken links as it crawls
          </span>
        </div>
      </div>

      {loading && <CrawlVisualization />}

      {result && (
        <>
          <SitemapSummary result={result} />
          <DownloadCard result={result} />
          <SitemapTable result={result} />
        </>
      )}
    </div>
  );
}
