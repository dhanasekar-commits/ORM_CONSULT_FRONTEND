import { buildMapEmbedUrl, buildDirectionsUrl, buildStreetViewUrl } from "./mapEmbedUrl.js";

const DEFAULT_SETTINGS = {
  mapType: "roadmap",
  zoom: 15,
  width: "100%",
  height: 400,
  borderRadius: 12,
  showMarker: true,
  showDirections: true,
  showStreetView: true,
  showFullscreen: true,
};

const DEFAULT_DISPLAY = {
  businessName: true,
  address: true,
  phone: true,
  website: true,
  email: true,
  openingHours: true,
  description: true,
};

function MapEditorPreview({ widget }) {
  const settings = { ...DEFAULT_SETTINGS, ...(widget.layout_json || {}) };
  const style = widget.style_json || {};
  const display = { ...DEFAULT_DISPLAY, ...(style.display || {}) };
  const source = widget.source || {};
  const isDark = !!style.darkMode;

  if (!source.latitude && !source.address && !source.business_name) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-sm text-gray-400">
        Connect a location in the Content tab to see a preview.
      </div>
    );
  }

  const mapUrl = buildMapEmbedUrl({
    latitude: source.latitude,
    longitude: source.longitude,
    address: source.address,
    businessName: source.business_name,
    mapType: settings.mapType,
    zoom: settings.zoom,
    showMarker: settings.showMarker,
  });

  const directionsUrl = settings.showDirections
    ? buildDirectionsUrl({
        latitude: source.latitude,
        longitude: source.longitude,
        address: source.address,
        businessName: source.business_name,
      })
    : null;

  const streetViewUrl = settings.showStreetView
    ? buildStreetViewUrl({ latitude: source.latitude, longitude: source.longitude })
    : null;

  return (
    <div
      className="mx-auto overflow-hidden rounded-xl border border-gray-200 shadow-sm"
      style={{ width: settings.width, maxWidth: "100%", borderRadius: settings.borderRadius, background: isDark ? "#111827" : "#fff" }}
    >
      {mapUrl && (
        <iframe
          title={widget.name}
          src={mapUrl}
          width="100%"
          height={settings.height}
          style={{ border: 0, display: "block", filter: isDark ? "invert(90%) hue-rotate(180deg)" : "none" }}
          loading="lazy"
          allowFullScreen={settings.showFullscreen}
        />
      )}

      <div className="space-y-1 p-4" style={{ color: isDark ? "#f3f4f6" : "#111827" }}>
        {display.businessName && source.business_name && <p className="font-semibold">{source.business_name}</p>}
        {display.description && source.description && <p className="text-sm opacity-80">{source.description}</p>}
        {display.address && source.address && <p className="text-sm opacity-80">{source.address}</p>}
        {display.phone && source.phone && <p className="text-sm opacity-80">📞 {source.phone}</p>}
        {display.website && source.website && (
          <a href={source.website} target="_blank" rel="noopener noreferrer" className="block text-sm text-primary-600 hover:underline">
            🌐 {source.website}
          </a>
        )}
        {display.email && source.email && <p className="text-sm opacity-80">✉️ {source.email}</p>}
        {display.openingHours && source.opening_hours_json && source.opening_hours_json.length > 0 && (
          <div className="text-sm opacity-80">
            {source.opening_hours_json.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        )}

        {(directionsUrl || streetViewUrl) && (
          <div className="flex gap-4 pt-2">
            {directionsUrl && (
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-primary-600 hover:underline">
                Get Directions →
              </a>
            )}
            {streetViewUrl && (
              <a href={streetViewUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-primary-600 hover:underline">
                Street View →
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MapEditorPreview;