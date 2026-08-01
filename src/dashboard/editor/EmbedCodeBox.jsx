import { useState } from "react";
import { API_BASE_URL } from "../../api/axiosClient";

function EmbedCodeBox({ widgetId }) {
  const [copied, setCopied] = useState(false);

  const snippet = `<div id="widgetcraft-${widgetId}"></div>
<script
  src="${API_BASE_URL}/embed/widget.js"
  data-widget-id="${widgetId}"
  data-api-base="${API_BASE_URL}">
</script>`;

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
