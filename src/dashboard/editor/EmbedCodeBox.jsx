import { useState } from "react";
import { API_BASE_URL } from "../../api/axiosClient";

function EmbedCodeBox({ widget, widgetId: legacyWidgetId }) {
  const [copied, setCopied] = useState(false);

  const id = widget?.id || legacyWidgetId;
  const isBusinessHours = widget?.type === "business_hours";
  
  // Use frontend URL for business hours, backend API URL for others
  const baseUrl = isBusinessHours 
    ? (import.meta.env.VITE_WIDGET_EMBED_URL || window.location.origin)
    : API_BASE_URL;

  const snippet = isBusinessHours 
    ? `<script\n  src="${baseUrl}/embed/widget.js"\n  data-widget-id="${id}">\n</script>`
    : `<div id="widgetcraft-${id}"></div>\n<script\n  src="${baseUrl}/embed/widget.js"\n  data-widget-id="${id}"\n  data-api-base="${API_BASE_URL}">\n</script>`;

  function handleCopy() {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-gray-900 p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-gray-400">Embed code</span>
        <button
          onClick={handleCopy}
          className="text-xs font-medium text-primary-400 hover:text-primary-300"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto text-xs text-gray-100">
        <code>{snippet}</code>
      </pre>
    </div>
  );
}

export default EmbedCodeBox;
