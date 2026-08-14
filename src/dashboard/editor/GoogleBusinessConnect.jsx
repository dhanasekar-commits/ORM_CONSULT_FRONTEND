import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, RefreshCw, Unplug, Building2, Star } from "lucide-react";
import { googleBusinessApi, GBP_RETURN_WIDGET_KEY } from "../../api/googleBusiness.js";
import { widgetsApi } from "../../api/widgets.js";

function formatLastSync(value) {
  if (!value) return "Never";
  try {
    return new Date(value).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return value;
  }
}

/**
 * Google Business Profile connection card for the Reviews widget's Content
 * tab. Handles the whole flow end to end:
 *   not connected  -> "Connect Google Business" (OAuth redirect)
 *   connected       -> pick a synced location, attach it to this widget
 *   attached        -> status card + Sync Now / Reconnect / Disconnect
 */
function GoogleBusinessConnect({ widget, onWidgetUpdate }) {
  const [accounts, setAccounts] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [loadingBusinessData, setLoadingBusinessData] = useState(true);
  const [startingOAuth, setStartingOAuth] = useState(false);
  const [connectingLocation, setConnectingLocation] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadBusinessData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadBusinessData() {
    setLoadingBusinessData(true);
    setError("");
    try {
      const [accountsData, locationsData] = await Promise.all([
        googleBusinessApi.getAccounts(),
        googleBusinessApi.getLocations(),
      ]);
      setAccounts(accountsData);
      setLocations(locationsData);

      // Preselect whichever location this widget is already connected to
      // (matched by place_id), so the dropdown reflects reality on load.
      const connected = widget.source
        ? locationsData.find((loc) => loc.place_id && loc.place_id === widget.source.place_id)
        : null;
      setSelectedLocationId(connected ? String(connected.id) : "");
    } catch {
      // Non-fatal -- most likely means nothing has been synced yet.
    } finally {
      setLoadingBusinessData(false);
    }
  }

  async function handleConnectGoogle() {
    setStartingOAuth(true);
    setError("");
    try {
      // Remembered so /dashboard/account can send the user straight back
      // here once the OAuth round trip and initial sync finish.
      sessionStorage.setItem(GBP_RETURN_WIDGET_KEY, String(widget.id));
      const { auth_url } = await googleBusinessApi.login();
      window.location.href = auth_url;
    } catch (err) {
      setError(err.response?.data?.detail || "Could not start Google sign-in");
      setStartingOAuth(false);
    }
  }

  async function handleConnectLocation() {
    if (!selectedLocationId) return;
    setConnectingLocation(true);
    setError("");
    try {
      const updated = await widgetsApi.connectBusinessLocation(widget.id, Number(selectedLocationId));
      onWidgetUpdate(updated);
    } catch (err) {
      setError(err.response?.data?.detail || "Could not connect this location");
    } finally {
      setConnectingLocation(false);
    }
  }

  async function handleSyncNow() {
    setSyncing(true);
    setError("");
    try {
      await googleBusinessApi.sync();
      await loadBusinessData();
      // Pull the freshly-synced reviews into this widget's cache too, if
      // it's already attached to a location.
      if (widget.source) {
        const updated = await widgetsApi.refreshReviews(widget.id);
        onWidgetUpdate(updated);
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Sync failed");
    } finally {
      setSyncing(false);
    }
  }

  async function handleDisconnect() {
    setDisconnecting(true);
    setError("");
    try {
      await widgetsApi.disconnectSource(widget.id);
      onWidgetUpdate({ ...widget, source: null, reviews: [] });
      setSelectedLocationId("");
    } catch (err) {
      setError(err.response?.data?.detail || "Could not disconnect");
    } finally {
      setDisconnecting(false);
    }
  }

  const isConnectedToGoogle = accounts.length > 0;
  const isBusinessSource =
    !!widget.source &&
    locations.some((loc) => loc.place_id && loc.place_id === widget.source.place_id);

  if (loadingBusinessData) {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-500">
        Checking Google Business connection…
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-lg border border-gray-200 p-4"
    >
      <div className="mb-3 flex items-center gap-2">
        <Building2 className="h-4 w-4 text-primary-600" />
        <h3 className="text-sm font-semibold text-gray-900">Google Business Profile</h3>
      </div>

      {!isConnectedToGoogle && (
        <div>
          <p className="mb-3 text-xs text-gray-500">
            Connect your Google Business Profile to pull in your full review history —
            not just the 5 most recent reviews.
          </p>
          <button
            onClick={handleConnectGoogle}
            disabled={startingOAuth}
            className="gradient-btn w-full rounded-lg px-3 py-2 text-sm disabled:opacity-60"
          >
            {startingOAuth ? "Redirecting to Google…" : "Connect Google Business"}
          </button>
        </div>
      )}

      {isConnectedToGoogle && isBusinessSource && (
        <div className="space-y-3">
          <div className="rounded-lg border border-green-100 bg-green-50 p-3">
            <p className="flex items-center gap-1.5 text-sm font-medium text-gray-900">
              <CheckCircle2 className="h-4 w-4 text-green-600" />
              {widget.source.business_name}
            </p>
            <p className="text-xs text-gray-500">{widget.source.address}</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-gray-600">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              {widget.source.rating ?? "—"} · {widget.source.rating_count ?? 0} reviews
            </p>
            <p className="mt-2 text-[11px] text-gray-400">
              Connected via Google Business Profile · Last synced{" "}
              {formatLastSync(widget.source.last_synced_at)}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 text-xs font-medium">
            <button
              onClick={handleSyncNow}
              disabled={syncing}
              className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-1.5 text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              <RefreshCw className={`h-3 w-3 ${syncing ? "animate-spin" : ""}`} />
              {syncing ? "Syncing…" : "Sync Now"}
            </button>
            <button
              onClick={handleConnectGoogle}
              disabled={startingOAuth}
              className="rounded-lg border border-gray-200 px-3 py-1.5 text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              Reconnect
            </button>
            <button
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-red-600 hover:bg-red-50 disabled:opacity-60"
            >
              <Unplug className="h-3 w-3" />
              {disconnecting ? "Disconnecting…" : "Disconnect"}
            </button>
          </div>

          {locations.length > 1 && (
            <details className="text-xs text-gray-500">
              <summary className="cursor-pointer select-none font-medium text-gray-600">
                Switch to a different location
              </summary>
              <div className="mt-2 flex gap-2">
                <select
                  value={selectedLocationId}
                  onChange={(e) => setSelectedLocationId(e.target.value)}
                  className="flex-1 rounded-lg border border-gray-300 px-2 py-1.5 text-xs focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option value="">Select a location…</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.title} {loc.address ? `— ${loc.address}` : ""}
                    </option>
                  ))}
                </select>
                <button
                  onClick={handleConnectLocation}
                  disabled={!selectedLocationId || connectingLocation}
                  className="rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-60"
                >
                  {connectingLocation ? "…" : "Switch"}
                </button>
              </div>
            </details>
          )}
        </div>
      )}

      {isConnectedToGoogle && !isBusinessSource && (
        <div className="space-y-2">
          <p className="text-xs text-gray-500">
            {locations.length === 0
              ? "Your Google account is connected but no locations have synced yet."
              : "Choose which synced Business Profile location this widget should use."}
          </p>
          {locations.length > 0 && (
            <div className="flex gap-2">
              <select
                value={selectedLocationId}
                onChange={(e) => setSelectedLocationId(e.target.value)}
                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="">Select a location…</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.title} {loc.address ? `— ${loc.address}` : ""}
                  </option>
                ))}
              </select>
              <button
                onClick={handleConnectLocation}
                disabled={!selectedLocationId || connectingLocation}
                className="rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white disabled:opacity-60"
              >
                {connectingLocation ? "…" : "Connect"}
              </button>
            </div>
          )}
          <button
            onClick={handleSyncNow}
            disabled={syncing}
            className="flex items-center gap-1 text-xs font-medium text-primary-600 hover:underline disabled:opacity-60"
          >
            <RefreshCw className={`h-3 w-3 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing…" : "Sync Google Business Profile"}
          </button>
        </div>
      )}

      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </motion.div>
  );
}

export default GoogleBusinessConnect;