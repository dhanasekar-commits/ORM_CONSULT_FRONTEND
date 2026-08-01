import Toggle from "../../shared/components/Toggle.jsx";

const DEFAULT_HEADER = {
  showHeading: true,
  showRating: true,
  showReviewCount: true,
  showWriteReview: true,
};

function HeaderPanel({ style, onChange }) {
  const header = { ...DEFAULT_HEADER, ...(style?.header || {}) };

  function updateHeader(key, value) {
    onChange({ ...style, header: { ...header, [key]: value } });
  }

  // "Overall Rating" is the master switch — turning it off hides the
  // whole rating summary row (rating number, stars, and review count).
  const overallRatingOn = header.showRating || header.showReviewCount;

  function toggleOverallRating(on) {
    onChange({
      ...style,
      header: { ...header, showRating: on, showReviewCount: on },
    });
  }

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-gray-200 p-3">
        <Toggle
          checked={overallRatingOn}
          onChange={toggleOverallRating}
          label="Overall Rating"
        />
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Elements</h3>
        <div className="space-y-3 rounded-lg border border-gray-200 p-3">
          <Toggle
            checked={header.showHeading}
            onChange={(v) => updateHeader("showHeading", v)}
            label="Heading"
          />
          <Toggle
            checked={header.showRating}
            onChange={(v) => updateHeader("showRating", v)}
            label="Rating"
          />
          <Toggle
            checked={header.showReviewCount}
            onChange={(v) => updateHeader("showReviewCount", v)}
            label="Number of Reviews"
          />
        </div>
      </div>

      <div className="rounded-lg border border-gray-200 p-3">
        <Toggle
          checked={header.showWriteReview}
          onChange={(v) => updateHeader("showWriteReview", v)}
          label="Write a Review"
        />
      </div>
    </div>
  );
}

export default HeaderPanel;
