// Builds keyless google.com/maps embed/action URLs from widget settings +
// connected location. This is the ONLY place that knows the current
// provider is the free iframe (no API key). To switch to the Maps Embed
// API or JS API later, change what these three functions return --
// every caller (MapEditorPreview, embed/widget.js) stays unchanged.

const TYPE_PARAM = { roadmap: "m", satellite: "k", hybrid: "h", terrain: "p" };

export function buildMapEmbedUrl({
  latitude,
  longitude,
  address,
  businessName,
  mapType = "roadmap",
  zoom = 15,
  showMarker = true,
}) {
  const hasCoords = latitude != null && longitude != null;

  // Prefer name/address over raw coordinates when we have it. Google's
  // keyless embed tries to resolve an internal "place info" card for
  // whatever query it's given -- a bare "lat,lng" query occasionally fails
  // that lookup ("Place info couldn't load" / PLACES_GET_PLACE: NOT_FOUND),
  // while a name+address query resolves to a real place directly and also
  // labels the pin properly instead of showing raw coordinates.
  const locationQuery = businessName
    ? `${businessName}${address ? ", " + address : ""}`
    : hasCoords
      ? `${latitude},${longitude}`
      : address || "";

  if (!locationQuery) return null;

  const params = new URLSearchParams({ z: String(zoom), output: "embed" });
  const t = TYPE_PARAM[mapType] || "";
  if (t) params.set("t", t);

  // Omitting the marker: Google's keyless embed only hides the pin when you
  // center with `ll=` instead of `q=` -- but ll= needs real coordinates.
  if (showMarker || !hasCoords) {
    params.set("q", locationQuery);
  } else {
    params.set("ll", locationQuery);
  }

  return `https://www.google.com/maps?${params.toString()}`;
}

export function buildDirectionsUrl({ latitude, longitude, address, businessName }) {
  const destination = latitude != null && longitude != null ? `${latitude},${longitude}` : businessName || address;
  if (!destination) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}

export function buildStreetViewUrl({ latitude, longitude }) {
  if (latitude == null || longitude == null) return null;
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${latitude},${longitude}`;
}