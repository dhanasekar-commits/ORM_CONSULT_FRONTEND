import { useState, useEffect } from "react";
import { getConnectedAccounts, disconnectAccount } from "../services/accountService";
import { PLATFORMS } from "../services/platformService";
import ConnectedAccountCard from "./ConnectedAccountCard";
import PlatformConnectButton from "./PlatformConnectButton";

const AccountsPage = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAccounts = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getConnectedAccounts();
      setAccounts(data);
    } catch (err) {
      setError("Could not load connected accounts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleDisconnect = async (accountId) => {
    const previous = accounts;
    setAccounts((prev) => prev.filter((a) => a.id !== accountId));
    try {
      await disconnectAccount(accountId);
    } catch (err) {
      setError("Failed to disconnect account.");
      setAccounts(previous);
    }
  };

  const connectedPlatforms = accounts.map((a) => a.platform);
  const availablePlatforms = PLATFORMS.filter((p) => !connectedPlatforms.includes(p));

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-xl font-semibold text-gray-800 mb-1">Connected Accounts</h1>
        <p className="text-sm text-gray-500">
          Connect your social platforms to schedule posts directly to them.
        </p>
      </div>

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {loading && <p className="text-sm text-gray-500">Loading accounts...</p>}

      {!loading && accounts.length > 0 && (
        <div className="space-y-3">
          {accounts.map((account) => (
            <ConnectedAccountCard
              key={account.id}
              account={account}
              onDisconnect={handleDisconnect}
            />
          ))}
        </div>
      )}

      {!loading && availablePlatforms.length > 0 && (
        <div>
          <h2 className="text-sm font-medium text-gray-700 mb-3">Add a platform</h2>
          <div className="flex flex-wrap gap-3">
            {availablePlatforms.map((platform) => (
              <PlatformConnectButton
                key={platform}
                platform={platform}
                onConnected={fetchAccounts}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AccountsPage;