import { useState } from "react";

const DEFAULT_DISPLAY = {
  businessName: true,
  address: true,
  phone: true,
  website: true,
  email: true,
  openingHours: true,
  description: true,
};

function MapDisplayPanel({ style, onChange }) {
  const [markerColor, setMarkerColor] = useState((style || {}).markerColor || "#ea4335");
  const [darkMode, setDarkMode] = useState(!!(style || {}).darkMode);
  const [display, setDisplay] = useState({ ...DEFAULT_DISPLAY, ...((style || {}).display || {}) });

  function push(next) {
    onChange({ ...(style || {}), ...next });
  }

  function updateDisplay(key, value) {
    const next = { ...display, [key]: value };
    setDisplay(next);
    push({ display: next });
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">Marker Color</label>
        <input
          type="color"
          value={markerColor}
          onChange={(e) => {
            setMarkerColor(e.target.value);
            push({ markerColor: e.target.value });
          }}
          className="h-9 w-16 rounded border border-gray-300"
        />
        <p className="mt-1 text-[11px] text-gray-400">
          Saved for later — the free embed always uses Google's default red pin. Takes visual effect once upgraded to the Maps JavaScript API.
        </p>
      </div>

      <label className="flex items-center justify-between text-sm text-gray-700">
        Dark Mode
        <input
          type="checkbox"
          checked={darkMode}
          onChange={(e) => {
            setDarkMode(e.target.checked);
            push({ darkMode: e.target.checked });
          }}
          className="h-4 w-4 rounded border-gray-300"
        />
      </label>

      <div className="space-y-2 border-t border-gray-100 pt-3">
        <h3 className="mb-1 text-sm font-semibold text-gray-900">Display Options</h3>
        {[
          ["businessName", "Business Name"],
          ["address", "Address"],
          ["phone", "Phone"],
          ["website", "Website"],
          ["email", "Email"],
          ["openingHours", "Opening Hours"],
          ["description", "Description"],
        ].map(([key, label]) => (
          <label key={key} className="flex items-center justify-between text-sm text-gray-700">
            {label}
            <input
              type="checkbox"
              checked={display[key]}
              onChange={(e) => updateDisplay(key, e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
          </label>
        ))}
      </div>
    </div>
  );
}

export default MapDisplayPanel;