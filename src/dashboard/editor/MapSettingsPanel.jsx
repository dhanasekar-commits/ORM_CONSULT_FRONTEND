import { useState } from "react";

const DEFAULTS = {
  mapType: "roadmap",
  zoom: 15,
  width: "100%",
  height: 400,
  borderRadius: 12,
  showMarker: true,
  showDirections: true,
  showStreetView: true,
  showFullscreen: true,
  showZoomControls: true,
};

function MapSettingsPanel({ layout, onChange }) {
  const [values, setValues] = useState({ ...DEFAULTS, ...(layout || {}) });

  function update(key, value) {
    const next = { ...values, [key]: value };
    setValues(next);
    onChange(next);
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Map Type</label>
        <select
          value={values.mapType}
          onChange={(e) => update("mapType", e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
        >
          <option value="roadmap">Roadmap</option>
          <option value="satellite">Satellite</option>
          <option value="hybrid">Hybrid</option>
          <option value="terrain">Terrain</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Zoom ({values.zoom})</label>
        <input
          type="range"
          min="1"
          max="20"
          value={values.zoom}
          onChange={(e) => update("zoom", Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Width</label>
          <input
            type="text"
            value={values.width}
            onChange={(e) => update("width", e.target.value)}
            placeholder="100% or 600px"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">Height (px)</label>
          <input
            type="number"
            value={values.height}
            onChange={(e) => update("height", Number(e.target.value))}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">
          Border Radius ({values.borderRadius}px)
        </label>
        <input
          type="range"
          min="0"
          max="32"
          value={values.borderRadius}
          onChange={(e) => update("borderRadius", Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="space-y-2 border-t border-gray-100 pt-3">
        {[
          ["showMarker", "Show Marker"],
          ["showDirections", "Show Directions Link"],
          ["showStreetView", "Show Street View Link"],
          ["showFullscreen", "Show Fullscreen"],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center justify-between text-sm text-gray-700">
            {label}
            <input
              type="checkbox"
              checked={values[key]}
              onChange={(e) => update(key, e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
          </label>
        ))}

        <label className="flex items-center justify-between text-sm text-gray-400">
          Show Zoom Controls
          <input type="checkbox" checked readOnly disabled className="h-4 w-4 rounded border-gray-200" />
        </label>
        <p className="text-[11px] text-gray-400">
          Google's default embed always shows its own zoom controls — this becomes adjustable once upgraded to the Maps JavaScript API.
        </p>
      </div>
    </div>
  );
}

export default MapSettingsPanel;