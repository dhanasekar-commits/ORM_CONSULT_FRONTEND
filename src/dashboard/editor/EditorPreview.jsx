function Stars({ count, color }) {
  return (
    <span style={{ color: color || "#fbbc04" }}>
      {"★".repeat(count)}{"☆".repeat(5 - count)}
    </span>
  );
}

function timeAgo(isoString) {
  if (!isoString) return null;
  const diffMs = Date.now() - new Date(isoString).getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days < 1) return "today";
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months === 1 ? "" : "s"} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years === 1 ? "" : "s"} ago`;
}

function Avatar({ src, name }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className="h-9 w-9 rounded-full object-cover"
        referrerPolicy="no-referrer"
      />
    );
  }
  const initial = (name || "?").trim().charAt(0).toUpperCase();
  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
      {initial}
    </div>
  );
}

const FONT_STACKS = {
  default: undefined,
  inter: "'Inter', system-ui, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: "'JetBrains Mono', Menlo, monospace",
};

const LAYOUT_GRID_CLASS = {
  grid: "grid grid-cols-1 gap-3 sm:grid-cols-2",
  carousel: "flex gap-3 overflow-x-auto pb-2",
  slider: "flex gap-3 overflow-x-auto pb-2 snap-x",
  list: "flex flex-col gap-3",
  masonry: "columns-1 sm:columns-2 gap-3 [&>*]:mb-3 [&>*]:break-inside-avoid",
};

function ReviewCard({ r, style, isDark, isCompact }) {
  const review = { showAvatar: true, showDate: true, showSource: true, cardStyle: "card", ...(style?.review || {}) };
  const radius = style?.borderRadius ?? 12;
  const cardBg = style?.cardBackground || (isDark ? "#1f2937" : "#ffffff");
  const starColor = style?.starColor;

  if (review.cardStyle === "minimal") {
    return (
      <div className={`p-3 ${isCompact ? "w-56 shrink-0" : ""}`}>
        <div className="flex items-center gap-2">
          <Stars count={r.rating} color={starColor} />
          <span className={`text-sm font-medium ${isDark ? "text-gray-100" : "text-gray-900"}`}>
            {r.author_name}
          </span>
        </div>
        <p className={`mt-1 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>{r.review_text}</p>
      </div>
    );
  }

  return (
    <div
      className={`border p-4 ${isDark ? "border-gray-700" : "border-gray-100"} ${isCompact ? "w-56 shrink-0" : ""}`}
      style={{ backgroundColor: cardBg, borderRadius: radius }}
    >
      <div className="flex items-center gap-2.5">
        {review.showAvatar && <Avatar src={r.profile_photo_url} name={r.author_name} />}
        <div>
          {r.author_url ? (
            <a
              href={r.author_url}
              target="_blank"
              rel="noopener noreferrer"
              className={`text-sm font-semibold hover:underline ${isDark ? "text-gray-100" : "text-gray-900"}`}
            >
              {r.author_name}
            </a>
          ) : (
            <p className={`text-sm font-semibold ${isDark ? "text-gray-100" : "text-gray-900"}`}>
              {r.author_name}
            </p>
          )}
          {review.showDate && r.review_time && (
            <p className="text-xs text-gray-400">{timeAgo(r.review_time)}</p>
          )}
        </div>
      </div>

      <div className="mt-1">
        <Stars count={r.rating} color={starColor} />
      </div>
      <p className={`mt-1 line-clamp-4 text-sm ${isDark ? "text-gray-300" : "text-gray-600"}`}>
        {r.review_text}
      </p>

      {review.showSource && r.author_url && (
        <a
          href={r.author_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-xs text-gray-400 hover:text-primary-600"
        >
          Posted on Google
        </a>
      )}
    </div>
  );
}

function EditorPreview({ widget }) {
  const style = widget.style_json || {};
  const layout = widget.layout_json || {};
  const layoutType = layout.type || "grid";
  const isDark = style.colorScheme === "dark";
  const accent = style.accentColor || "#1f47e6";
  const radius = style.borderRadius ?? 12;
  const fontFamily = FONT_STACKS[style.font] || undefined;

  const header = {
    showHeading: true,
    showRating: true,
    showReviewCount: true,
    showWriteReview: true,
    ...(style.header || {}),
  };

  const widgetBg = style.widgetBackground || (isDark ? "#111827" : "transparent");
  const titleColor = style.titleColor || (isDark ? "#f9fafb" : "#111827");
  const headerBg = style.headerBackground || (isDark ? "#1f2937" : "#f5f5f5");

  // Card Badge layout: just the compact rating badge, no review grid at all
  if (layoutType === "badge") {
    return (
      <div className="mx-auto max-w-2xl" style={{ fontFamily, backgroundColor: widgetBg, padding: 16, borderRadius: radius }}>
        {style.customCss && <style>{style.customCss}</style>}
        <div
          className="inline-flex items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-2.5 shadow-sm"
        >
          <div>
            <div className="text-lg font-bold text-gray-900">
              {widget.source?.rating ?? "-"} <Stars count={Math.round(widget.source?.rating || 0)} color={style.starColor} />
            </div>
            {header.showReviewCount && (
              <p className="text-xs text-gray-500">{widget.source?.rating_count ?? 0} reviews</p>
            )}
          </div>
          {header.showWriteReview && widget.source?.write_review_url && (
            <a
              href={widget.source.write_review_url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md px-3 py-1.5 text-xs font-semibold text-white"
              style={{ backgroundColor: accent }}
            >
              Write a Review
            </a>
          )}
        </div>
      </div>
    );
  }

  const isCompact = layoutType === "carousel" || layoutType === "slider";
  const gridClass = LAYOUT_GRID_CLASS[layoutType] || LAYOUT_GRID_CLASS.grid;

  return (
    <div
      className="mx-auto max-w-2xl"
      style={{ fontFamily, backgroundColor: widgetBg, padding: isDark ? 16 : 0, borderRadius: radius }}
    >
      {style.customCss && <style>{style.customCss}</style>}

      {header.showHeading && (
        <h2 className="mb-4 text-center text-xl font-semibold" style={{ color: titleColor }}>
          What our customers say
        </h2>
      )}

      {widget.source ? (
        (header.showRating || header.showReviewCount || header.showWriteReview) && (
          <div
            className="mb-4 flex items-center justify-between p-4"
            style={{ backgroundColor: headerBg, borderRadius: radius }}
          >
            <div>
              {header.showRating && (
                <div className="text-2xl font-bold" style={{ color: isDark ? "#f9fafb" : "#111827" }}>
                  {widget.source.rating} <Stars count={Math.round(widget.source.rating || 0)} color={style.starColor} />
                </div>
              )}
              {header.showReviewCount && (
                <p className="text-sm text-gray-500">{widget.source.rating_count} reviews</p>
              )}
            </div>

            {header.showWriteReview && widget.source.write_review_url && (
              <a
                href={widget.source.write_review_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg px-3 py-2 text-sm font-medium text-white"
                style={{ backgroundColor: style.loadMoreColor || accent }}
              >
                Review us on Google
              </a>
            )}
          </div>
        )
      ) : (
        <div className="mb-4 rounded-xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-400">
          Connect a Google Business in the Content tab to see live reviews here.
        </div>
      )}

      {widget.source && (!widget.reviews || widget.reviews.length === 0) && (
        <div className="mb-4 rounded-xl border border-dashed border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-700">
          No reviews found. If you're seeing a rating/count above but no cards here, your
          Google Cloud project's Places API key likely doesn't have the "Enterprise" tier
          enabled — that's the tier the <code>reviews</code> field belongs to (rating and
          review count are a lower, cheaper tier, which is why those show but this doesn't).
        </div>
      )}

      {widget.reviews?.length > 0 && (() => {
        const visibleReviews = widget.reviews
          .filter((r) => !r.is_hidden)
          .sort((a, b) => (a.is_pinned === b.is_pinned ? 0 : a.is_pinned ? -1 : 1));

        return visibleReviews.length > 0 ? (
          <div className={gridClass}>
            {visibleReviews.map((r, i) => (
              <ReviewCard key={r.id ?? i} r={r} style={style} isDark={isDark} isCompact={isCompact} />
            ))}
          </div>
        ) : null;
      })()}
    </div>
  );
}

export default EditorPreview;
