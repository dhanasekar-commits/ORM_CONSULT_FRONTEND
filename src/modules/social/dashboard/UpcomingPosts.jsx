import { Link } from "react-router-dom";
import { formatDateTime } from "../utils/dateFormatter";

// posts: array of upcoming scheduled posts, most recent first
const UpcomingPosts = ({ posts = [], loading = false }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-gray-800">Upcoming Posts</h3>
        <Link to="/dashboard/social/posts/calendar" className="text-sm text-indigo-600 hover:underline">
          View calendar
        </Link>
      </div>

      {loading && <p className="text-sm text-gray-500">Loading...</p>}

      {!loading && posts.length === 0 && (
        <p className="text-sm text-gray-400 py-6 text-center">Nothing scheduled yet.</p>
      )}

      <ul className="divide-y divide-gray-100">
        {posts.map((post) => (
          <li key={post.id} className="py-3 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-gray-700 truncate">{post.content}</p>
              <p className="text-xs text-gray-400">{formatDateTime(post.scheduled_at)}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {(post.platforms || []).map((platform) => (
                <img
                  key={platform}
                  src={`/icons/${platform}.svg`}
                  alt={platform}
                  className="w-4 h-4"
                />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UpcomingPosts;