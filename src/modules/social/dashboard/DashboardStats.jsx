const STAT_CONFIG = [
  { key: "scheduled", label: "Scheduled", color: "text-blue-600 bg-blue-50" },
  { key: "published", label: "Published", color: "text-green-600 bg-green-50" },
  { key: "draft", label: "Drafts", color: "text-gray-600 bg-gray-100" },
  { key: "failed", label: "Failed", color: "text-red-600 bg-red-50" },
];

// stats: { scheduled: number, published: number, draft: number, failed: number }
const DashboardStats = ({ stats = {} }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
      {STAT_CONFIG.map(({ key, label, color }) => (
        <div key={key} className="bg-white rounded-xl border border-gray-200 p-4">
          <div className={`inline-block text-xs font-medium px-2 py-1 rounded-full mb-2 ${color}`}>
            {label}
          </div>
          <div className="text-2xl font-semibold text-gray-800">{stats[key] ?? 0}</div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;