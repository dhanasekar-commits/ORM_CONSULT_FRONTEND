import Toggle from "../../shared/components/Toggle.jsx";

const DEFAULT_REVIEW = {
  cardStyle: "card", // "card" | "minimal"
  showAvatar: true,
  showDate: true,
  showSource: true,
};

function ReviewPanel({ style, onChange }) {
  const review = { ...DEFAULT_REVIEW, ...(style?.review || {}) };

  function update(key, value) {
    onChange({ ...style, review: { ...review, [key]: value } });
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Review Style</h3>
        <div className="flex gap-2">
          {[
            { value: "card", label: "Card" },
            { value: "minimal", label: "Minimal" },
          ].map((opt) => (
            <button
              key={opt.value}
              onClick={() => update("cardStyle", opt.value)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                review.cardStyle === opt.value
                  ? "border-primary-500 bg-primary-50 text-primary-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Elements</h3>
        <div className="space-y-3 rounded-lg border border-gray-200 p-3">
          <Toggle
            checked={review.showAvatar}
            onChange={(v) => update("showAvatar", v)}
            label="Avatar"
          />
          <Toggle
            checked={review.showDate}
            onChange={(v) => update("showDate", v)}
            label="Date"
          />
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Review Source Style</h3>
        <div className="rounded-lg border border-gray-200 p-3">
          <Toggle
            checked={review.showSource}
            onChange={(v) => update("showSource", v)}
            label='Show "Posted on Google"'
          />
        </div>
      </div>
    </div>
  );
}

export default ReviewPanel;
