import { useState } from "react";
import { widgetsApi } from "../../api/widgets.js";

// Google Maps widget's "Content" tab -- the Maps equivalent of ContentPanel.jsx.
// Kept as its own component (not merged into ContentPanel) so the Reviews
// editor's existing panel is never touched.
function MapContentPanel({ widget, onWidgetUpdate }) {
  // Search-by-name (mirrors ContentPanel.jsx's business search, reusing the
  // same /api/google/search-place endpoint -- no backend changes needed).
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Paste-a-link/Place-ID -- kept as a secondary option alongside search.
  const [mapsInput, setMapsInput] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState("");

  const source = widget.source || {};
  const [fields, setFields] = useState({
    business_name: source.business_name || "",
    address: source.address || "",
    phone: source.phone || "",
    website: source.website || "",
    email: source.email || "",
    description: source.description || "",
    latitude: source.latitude ?? "",
    longitude: source.longitude ?? "",
  });
  const [savingFields, setSavingFields] = useState(false);
  const [savedTick, setSavedTick] = useState(false);

  function syncFieldsFrom(updatedWidget) {
    const s = updatedWidget.source || {};
    setFields({
      business_name: s.business_name || "",
      address: s.address || "",
      phone: s.phone || "",
      website: s.website || "",
      email: s.email || "",
      description: s.description || "",
      latitude: s.latitude ?? "",
      longitude: s.longitude ?? "",
    });
  }

  async function handleSearch(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setError("");
    try {
      const data = await widgetsApi.searchPlace(query.trim());
      setResults(data);
    } catch (err) {
      setError(err.response?.data?.detail || "Search failed. Check the Google API key on the backend.");
    } finally {
      setSearching(false);
    }
  }

  async function connectPlaceId(placeId) {
    setConnecting(true);
    setError("");
    try {
      const updated = await widgetsApi.connectMapsSource(widget.id, placeId);
      onWidgetUpdate(updated);
      syncFieldsFrom(updated);
      setResults([]);
      setQuery("");
      setMapsInput("");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not connect that location");
    } finally {
      setConnecting(false);
    }
  }

  async function handleConnect(e) {
    e.preventDefault();
    if (!mapsInput.trim()) return;
    await connectPlaceId(mapsInput.trim());
  }

  function handleFieldChange(key, value) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  async function handleSaveFields() {
    setSavingFields(true);
    setError("");
    try {
      const payload = {
        ...fields,
        latitude: fields.latitude === "" ? null : Number(fields.latitude),
        longitude: fields.longitude === "" ? null : Number(fields.longitude),
      };
      const updated = await widgetsApi.update(widget.id, { source: payload });
      onWidgetUpdate(updated);
      setSavedTick(true);
      setTimeout(() => setSavedTick(false), 1500);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not save business details");
    } finally {
      setSavingFields(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Connected location</h3>

        {widget.source ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-sm font-medium text-gray-900">
              {widget.source.business_name || "Untitled location"}
            </p>
            <p className="text-xs text-gray-500">{widget.source.address}</p>
            {widget.source.latitude != null && (
              <p className="mt-1 text-xs text-gray-400">
                {widget.source.latitude.toFixed(5)}, {widget.source.longitude.toFixed(5)}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-gray-500">No location connected yet. Search below.</p>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">
          {widget.source ? "Search a different business" : "Search your business name"}
        </h3>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Blue Bottle Coffee"
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
          <button
            type="submit"
            disabled={searching}
            className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {searching ? "…" : "Search"}
          </button>
        </form>

        {results.length > 0 && (
          <div className="mt-3 space-y-2">
            {results.map((r) => (
              <button
                key={r.place_id}
                onClick={() => connectPlaceId(r.place_id)}
                disabled={connecting}
                className="block w-full rounded-lg border border-gray-200 p-3 text-left text-sm hover:border-primary-300 hover:bg-primary-50 disabled:opacity-60"
              >
                <p className="font-medium text-gray-900">{r.name}</p>
                <p className="text-xs text-gray-500">{r.address}</p>
              </button>
            ))}
          </div>
        )}

        <details className="mt-4">
          <summary className="cursor-pointer text-xs font-medium text-gray-500 hover:text-gray-700">
            Or paste a Google Maps link / Place ID instead
          </summary>
          <form onSubmit={handleConnect} className="mt-2 flex gap-2">
            <input
              type="text"
              value={mapsInput}
              onChange={(e) => setMapsInput(e.target.value)}
              placeholder="Paste a Google Maps link or Place ID…"
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <button
              type="submit"
              disabled={connecting}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 disabled:opacity-60"
            >
              {connecting ? "…" : "Connect"}
            </button>
          </form>
        </details>

        {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      </div>

      <div>
        <h3 className="mb-2 text-sm font-semibold text-gray-900">Business details</h3>
        <p className="mb-3 text-xs text-gray-400">
          Auto-filled from Google where available — edit anything below.
        </p>
        <div className="space-y-3">
          {[
            ["business_name", "Business Name", "text"],
            ["address", "Address", "text"],
            ["phone", "Phone Number", "text"],
            ["website", "Website", "text"],
            ["email", "Email", "email"],
          ].map(([key, label, type]) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
              <input
                type={type}
                value={fields[key]}
                onChange={(e) => handleFieldChange(key, e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
          ))}

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600">Description</label>
            <textarea
              value={fields.description}
              onChange={(e) => handleFieldChange("description", e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Latitude</label>
              <input
                type="number"
                step="any"
                value={fields.latitude}
                onChange={(e) => handleFieldChange("latitude", e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Longitude</label>
              <input
                type="number"
                step="any"
                value={fields.longitude}
                onChange={(e) => handleFieldChange("longitude", e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
            </div>
          </div>

          <button
            onClick={handleSaveFields}
            disabled={savingFields}
            className="gradient-btn w-full rounded-lg px-3 py-2 text-sm disabled:opacity-60"
          >
            {savingFields ? "Saving…" : savedTick ? "Saved ✓" : "Save details"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default MapContentPanel;