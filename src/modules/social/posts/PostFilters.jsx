import { PLATFORMS } from "../services/platformService";

const STATUSES = ["all", "draft", "scheduled", "published", "failed"];

// filters: { status, platform } ; onChange(newFilters)
const PostFilters = ({ filters, onChange }) => {
  const handleStatusChange = (status) => {
    onChange({ ...filters, status });
  };

  const handlePlatformChange = (e) => {
    onChange({ ...filters, platform: e.target.value });
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
      <div className="flex gap-2 flex-wrap">
        {STATUSES.map((status) => (
          <button
            key={status}
            onClick={() => handleStatusChange(status)}
            className={`text-sm px-3 py-1.5 rounded-full capitalize border transition ${
              filters.status === status
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-gray-600 border-gray-300 hover:border-indigo-400"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <select
        value={filters.platform || ""}
        onChange={handlePlatformChange}
        className="ml-auto text-sm rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option value="">All platforms</option>
        {PLATFORMS.map((platform) => (
          <option key={platform} value={platform} className="capitalize">
            {platform}
          </option>
        ))}
      </select>
    </div>
  );
};

export default PostFilters;