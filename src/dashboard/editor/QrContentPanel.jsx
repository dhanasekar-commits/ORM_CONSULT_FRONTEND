import { QR_TYPES, getQrType } from "./qrDataBuilders.js";

const DEFAULT_CONTENT = { type: "url", fields: {} };

/**
 * QR widget's "Generate" tab. Content shape lives in widget.layout_json.content
 * = { type, fields } -- same "reuse layout_json/style_json" convention the
 * Maps widget established, so no new widget columns/tables are needed.
 */
function QrContentPanel({ layout, onChange }) {
  const content = (layout || {}).content || DEFAULT_CONTENT;
  const activeType = getQrType(content.type);

  function setType(key) {
    onChange({ ...(layout || {}), content: { type: key, fields: {} } });
  }

  function setField(name, value) {
    onChange({
      ...(layout || {}),
      content: { ...content, fields: { ...content.fields, [name]: value } },
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Type</label>
        <select
          value={content.type}
          onChange={(e) => setType(e.target.value)}
          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          {QR_TYPES.map((t) => (
            <option key={t.key} value={t.key}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {activeType.fields.map((field) => {
          const value = content.fields[field.name] ?? "";
          if (field.type === "checkbox") {
            return (
              <label key={field.name} className="flex items-center justify-between text-sm text-gray-700">
                {field.label}
                <input
                  type="checkbox"
                  checked={!!value}
                  onChange={(e) => setField(field.name, e.target.checked)}
                  className="h-4 w-4 rounded border-gray-300"
                />
              </label>
            );
          }
          if (field.type === "select") {
            return (
              <div key={field.name}>
                <label className="mb-1 block text-xs font-medium text-gray-600">{field.label}</label>
                <select
                  value={value || field.default || field.options[0]}
                  onChange={(e) => setField(field.name, e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  {field.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            );
          }
          if (field.type === "textarea") {
            return (
              <div key={field.name}>
                <label className="mb-1 block text-xs font-medium text-gray-600">{field.label}</label>
                <textarea
                  rows={3}
                  value={value}
                  placeholder={field.placeholder}
                  onChange={(e) => setField(field.name, e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
            );
          }
          return (
            <div key={field.name}>
              <label className="mb-1 block text-xs font-medium text-gray-600">{field.label}</label>
              <input
                type={field.type === "number" ? "number" : "text"}
                value={value}
                placeholder={field.placeholder}
                onChange={(e) => setField(field.name, e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default QrContentPanel;