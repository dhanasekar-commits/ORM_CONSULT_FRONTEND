const ACCENT_PRESETS = [
  "#3366ff", "#7c3aed", "#db2777", "#dc2626",
  "#ea580c", "#eab308", "#16a34a", "#0d9488",
];

const FONTS = [
  { value: "default", label: "Default" },
  { value: "inter", label: "Inter" },
  { value: "serif", label: "Serif" },
  { value: "mono", label: "Monospace" },
];

function Section({ title, children }) {
  return (
    <details className="group rounded-lg border border-gray-200 open:pb-3">
      <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2.5 text-sm font-medium text-gray-800">
        {title}
        <span className="text-gray-400 transition-transform group-open:rotate-90">›</span>
      </summary>
      <div className="space-y-3 px-3 pt-1">{children}</div>
    </details>
  );
}

function ColorField({ label, value, fallback, onChange }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-gray-500">{label}</span>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value || fallback}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 w-7 cursor-pointer rounded border border-gray-200"
        />
        <span className="w-16 text-xs text-gray-400">{value || fallback}</span>
      </div>
    </div>
  );
}

function StylePanel({ style, layout, onChange }) {
  function updateStyle(key, value) {
    onChange({ style: { ...style, [key]: value }, layout });
  }

  const colorScheme = style?.colorScheme || "light";

  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Color Scheme</h3>
        <div className="flex gap-2">
          {["light", "dark"].map((scheme) => (
            <button
              key={scheme}
              onClick={() => updateStyle("colorScheme", scheme)}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-colors ${
                colorScheme === scheme
                  ? "border-primary-500 bg-primary-50 text-primary-700"
                  : "border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {scheme}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Accent Color</h3>
        <div className="flex flex-wrap items-center gap-2">
          {ACCENT_PRESETS.map((hex) => (
            <button
              key={hex}
              onClick={() => updateStyle("accentColor", hex)}
              style={{ backgroundColor: hex }}
              className={`h-7 w-7 rounded-full border-2 transition-transform ${
                (style?.accentColor || "#3366ff") === hex
                  ? "border-gray-900 scale-110"
                  : "border-transparent"
              }`}
              aria-label={hex}
            />
          ))}
          <input
            type="color"
            value={style?.accentColor || "#3366ff"}
            onChange={(e) => updateStyle("accentColor", e.target.value)}
            className="h-7 w-7 cursor-pointer rounded-full border border-gray-200"
            title="Custom color"
          />
        </div>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Font</h3>
        <select
          value={style?.font || "default"}
          onChange={(e) => updateStyle("font", e.target.value)}
          className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
        >
          {FONTS.map((f) => (
            <option key={f.value} value={f.value}>{f.label}</option>
          ))}
        </select>
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Customize Elements</h3>
        <div className="space-y-2">
          <Section title="Background">
            <ColorField
              label="Widget background"
              value={style?.widgetBackground}
              fallback="#ffffff"
              onChange={(v) => updateStyle("widgetBackground", v)}
            />
          </Section>

          <Section title="Widget Title">
            <ColorField
              label="Title color"
              value={style?.titleColor}
              fallback="#111111"
              onChange={(v) => updateStyle("titleColor", v)}
            />
          </Section>

          <Section title="Header">
            <ColorField
              label="Header background"
              value={style?.headerBackground}
              fallback="#f5f5f5"
              onChange={(v) => updateStyle("headerBackground", v)}
            />
          </Section>

          <Section title="Rating">
            <ColorField
              label="Star color"
              value={style?.starColor}
              fallback="#fbbc04"
              onChange={(v) => updateStyle("starColor", v)}
            />
          </Section>

          <Section title="Review Card">
            <ColorField
              label="Card background"
              value={style?.cardBackground}
              fallback="#ffffff"
              onChange={(v) => updateStyle("cardBackground", v)}
            />
            <div>
              <span className="text-xs text-gray-500">Corner radius</span>
              <input
                type="range"
                min="0"
                max="24"
                value={style?.borderRadius ?? 12}
                onChange={(e) => updateStyle("borderRadius", Number(e.target.value))}
                className="mt-1 w-full"
              />
            </div>
          </Section>

          <Section title="Load More Button">
            <ColorField
              label="Button color"
              value={style?.loadMoreColor}
              fallback={style?.accentColor || "#3366ff"}
              onChange={(v) => updateStyle("loadMoreColor", v)}
            />
          </Section>

          <Section title="Custom CSS">
            <textarea
              value={style?.customCss || ""}
              onChange={(e) => updateStyle("customCss", e.target.value)}
              rows={5}
              placeholder=".wc-card { ... }"
              className="w-full rounded-lg border border-gray-200 p-2 font-mono text-xs"
            />
          </Section>
        </div>
      </div>
    </div>
  );
}

export default StylePanel;
