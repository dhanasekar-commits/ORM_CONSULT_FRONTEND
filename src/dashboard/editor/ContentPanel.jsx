import { useState } from "react";
import { widgetsApi } from "../../api/widgets.js";
import GoogleBusinessConnect from "./GoogleBusinessConnect.jsx";

function ReviewRowMenu({ review, onView, onTogglePin, onToggleHide }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        aria-label="Review actions"
      >
        •••
      </button>

      {open && (
        <>
          {/* Click-away overlay */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-7 z-20 w-40 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
            <button
              onClick={() => { setOpen(false); onView(review); }}
              className="block w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
            >
              View Review
            </button>
            <button
              onClick={() => { setOpen(false); onTogglePin(review); }}
              className="block w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
            >
              {review.is_pinned ? "Unpin" : "Pin to Top"}
            </button>
            <button
              onClick={() => { setOpen(false); onToggleHide(review); }}
              className="block w-full px-3 py-2 text-left text-xs text-gray-700 hover:bg-gray-50"
            >
              {review.is_hidden ? "Unhide" : "Hide"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function ContentPanel({ widget, onWidgetUpdate }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");
  const [viewingReview, setViewingReview] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setError("");
    try {
      const data = await widgetsApi.searchPlace(query.trim());
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Search failed. Check the Google API key on the backend.");
    } finally {
      setSearching(false);
    }
  }

  async function handleConnect(placeId) {
    setConnecting(true);
    setError("");
    try {
  const updated = await widgetsApi.connectSource(widget.id, placeId);

  console.log("Selected Place ID:", placeId);
  console.log("Updated widget:", updated);

  onWidgetUpdate(updated);

  setResults([]);
  setQuery("");
} catch (err) {
  setError(err.response?.data?.detail || "Could not connect this business");
} finally {
      setConnecting(false);
    }
  }

  async function handleRefresh() {
    setConnecting(true);
    setError("");
    try {
      const updated = await widgetsApi.refreshReviews(widget.id);
      onWidgetUpdate(updated);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not refresh reviews");
    } finally {
      setConnecting(false);
    }
  }

  async function handleTogglePin(review) {
    try {
      const updated = await widgetsApi.updateReviewFlags(widget.id, review.id, {
        is_pinned: !review.is_pinned,
      });
      onWidgetUpdate(updated);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not update review");
    }
  }

  async function handleToggleHide(review) {
    try {
      const updated = await widgetsApi.updateReviewFlags(widget.id, review.id, {
        is_hidden: !review.is_hidden,
      });
      onWidgetUpdate(updated);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not update review");
    }
  }

  // Pinned reviews float to the top of the management list too, for consistency
  // with how they'll appear in the published widget.
  const sortedReviews = [...(widget.reviews || [])].sort((a, b) => {
    if (a.is_pinned !== b.is_pinned) return a.is_pinned ? -1 : 1;
    return 0;
  });

  return (
    <div className="space-y-5">
      <GoogleBusinessConnect widget={widget} onWidgetUpdate={onWidgetUpdate} />

      <details className="rounded-lg border border-gray-200 p-3">
        <summary className="cursor-pointer select-none text-sm font-semibold text-gray-900">
          {widget.source
            ? "Switch business manually (Google Places search)"
            : "Or connect manually via Google Places search"}
        </summary>

        <div className="mt-3 space-y-3">
          {widget.source && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-sm font-medium text-gray-900">{widget.source.business_name}</p>
              <p className="text-xs text-gray-500">{widget.source.address}</p>
              <p className="mt-1 text-xs text-gray-600">
                ⭐ {widget.source.rating} · {widget.source.rating_count} reviews
              </p>
              <button
                onClick={handleRefresh}
                disabled={connecting}
                className="mt-2 text-xs font-medium text-primary-600 hover:underline disabled:opacity-60"
              >
                {connecting ? "Refreshing…" : "Refresh reviews"}
              </button>
            </div>
          )}

          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search your business name…"
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <button
              type="submit"
              disabled={searching}
              className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
            >
              {searching ? "…" : "Search"}
            </button>
          </form>

          {error && <p className="text-xs text-red-600">{error}</p>}

          {results.length > 0 && (
            <div className="space-y-2">
              {results.map((r) => (
                <button
                  key={r.place_id}
                  onClick={() => handleConnect(r.place_id)}
                  disabled={connecting}
                  className="block w-full rounded-lg border border-gray-200 p-3 text-left text-sm hover:border-primary-300 hover:bg-primary-50 disabled:opacity-60"
                >
                  <p className="font-medium text-gray-900">{r.name}</p>
                  <p className="text-xs text-gray-500">{r.address}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </details>

      {sortedReviews.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold text-gray-900">
            Reviews ({sortedReviews.length})
          </h3>
          <div className="max-h-80 space-y-2 overflow-y-auto">
            {sortedReviews.map((r) => (
              <div
                key={r.id}
                className={`rounded-lg border p-2 text-xs ${
                  r.is_hidden ? "border-gray-100 bg-gray-50 opacity-60" : "border-gray-100"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 font-medium text-gray-800">
                      {r.is_pinned && <span title="Pinned">📌</span>}
                      {r.author_name}
                      {r.is_hidden && (
                        <span className="rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-normal text-gray-500">
                          Hidden
                        </span>
                      )}
                    </p>
                    <p className="text-gray-500 line-clamp-2">{r.review_text}</p>
                  </div>
                  <ReviewRowMenu
                    review={r}
                    onView={setViewingReview}
                    onTogglePin={handleTogglePin}
                    onToggleHide={handleToggleHide}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewingReview && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setViewingReview(null)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold text-gray-900">{viewingReview.author_name}</p>
              <button
                onClick={() => setViewingReview(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <p className="mb-2 text-sm text-yellow-500">
              {"★".repeat(viewingReview.rating)}{"☆".repeat(5 - viewingReview.rating)}
            </p>
            <p className="text-sm text-gray-600">{viewingReview.review_text}</p>
            {viewingReview.author_url && (
              <a
                href={viewingReview.author_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-xs font-medium text-primary-600 hover:underline"
              >
                View on Google →
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ContentPanel;