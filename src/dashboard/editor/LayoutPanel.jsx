const LAYOUTS = [
  { value: "carousel", label: "Carousel" },
  { value: "grid", label: "Grid" },
  { value: "masonry", label: "Masonry" },
  { value: "list", label: "List" },
  { value: "slider", label: "Slider" },
  { value: "badge", label: "Card Badge" },
];

function LayoutSwatch({ type }) {
  // Small non-interactive preview shape so each option is visually
  // distinguishable without needing real screenshot assets.
  if (type === "badge") {
    return (
      <div className="flex h-16 items-center justify-center">
        <div className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-[10px] font-medium shadow-sm">
          ⭐ 4.9 · 54 reviews
        </div>
      </div>
    );
  }

  const barsByType = {
    carousel: ["w-1/3", "w-1/3", "w-1/3"],
    grid: ["w-[48%]", "w-[48%]"],
    masonry: ["w-[48%] h-6", "w-[48%] h-10"],
    list: ["w-full h-3", "w-full h-3", "w-full h-3"],
    slider: ["w-full"],
  };
  const bars = barsByType[type] || [];

  return (
    <div className={`flex h-16 gap-1 p-2 ${type === "list" ? "flex-col" : "flex-wrap"}`}>
      {bars.map((cls, i) => (
        <div key={i} className={`rounded bg-gray-200 ${cls || "h-full"}`} />
      ))}
    </div>
  );
}

function LayoutPanel({ layout, onChange }) {
  const current = layout?.type || "grid";

  return (
    <div>
      <h3 className="mb-3 text-sm font-semibold text-gray-900">Layout</h3>
      <div className="grid grid-cols-2 gap-3">
        {LAYOUTS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange({ ...layout, type: opt.value })}
            className={`overflow-hidden rounded-lg border-2 text-left transition-colors ${
              current === opt.value
                ? "border-primary-500"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="border-b border-gray-100 bg-gray-50">
              <LayoutSwatch type={opt.value} />
            </div>
            <div
              className={`px-2 py-1.5 text-xs font-medium ${
                current === opt.value ? "text-primary-700" : "text-gray-600"
              }`}
            >
              {opt.label}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default LayoutPanel;
