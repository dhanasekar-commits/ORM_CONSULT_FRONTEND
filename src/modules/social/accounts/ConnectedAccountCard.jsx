import { getPlatformMeta } from "../services/platformService";

// account: { id, platform, platform_username, connected_at }
const ConnectedAccountCard = ({ account, onDisconnect }) => {
  const meta = getPlatformMeta(account.platform);

  const handleDisconnect = () => {
    if (window.confirm(`Disconnect your ${meta?.label || account.platform} account?`)) {
      onDisconnect?.(account.id);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <img src={meta?.icon || "/icons/default.svg"} alt={account.platform} className="w-8 h-8" />
        <div>
          <p className="text-sm font-medium text-gray-800">{meta?.label || account.platform}</p>
          <p className="text-xs text-gray-500">{account.platform_username}</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-50 text-green-600">
          Connected
        </span>
        <button
          onClick={handleDisconnect}
          className="text-sm text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition"
        >
          Disconnect
        </button>
      </div>
    </div>
  );
};

export default ConnectedAccountCard;