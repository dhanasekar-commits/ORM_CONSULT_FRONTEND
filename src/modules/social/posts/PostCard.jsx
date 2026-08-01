import { useNavigate } from "react-router-dom";
import { formatDateTime } from "../utils/dateFormatter";
import { API_BASE_URL } from "../utils/constants";

// post.media_url comes back from the backend as a relative path
// (e.g. "/media/xyz.png"). It must be resolved against the backend's
// origin, not the frontend's, or the browser 404s and falls back to
// showing the alt text.
const resolveMediaUrl = (mediaUrl) => {
  if (!mediaUrl) return null;
  if (mediaUrl.startsWith("http://") || mediaUrl.startsWith("https://")) return mediaUrl;
  return `${API_BASE_URL}${mediaUrl}`;
};

const STATUS_STYLES = {
  draft: "bg-gray-100 text-gray-600",
  scheduled: "bg-blue-50 text-blue-600",
  published: "bg-green-50 text-green-600",
  failed: "bg-red-50 text-red-600",
};

// post: { id, content, media_url, platforms, status, scheduled_at }
const PostCard = ({ post, onDelete }) => {
  const navigate = useNavigate();

  const handleDelete = () => {
    if (window.confirm("Delete this post? This cannot be undone.")) {
      onDelete?.(post.id);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
            STATUS_STYLES[post.status] || "bg-gray-100 text-gray-600"
          }`}
        >
          {post.status}
        </span>
        <span className="text-xs text-gray-400">{formatDateTime(post.scheduled_at)}</span>
      </div>

      {post.media_url && (
        <img
          src={resolveMediaUrl(post.media_url)}
          alt="Post media"
          className="w-full h-40 object-cover rounded-lg border border-gray-100"
        />
      )}

      <p className="text-sm text-gray-700 line-clamp-3">{post.content}</p>

      <div className="flex items-center gap-2">
        {(post.platforms || []).map((platform) => (
          <img
            key={platform}
            src={`/icons/${platform}.svg`}
            alt={platform}
            title={platform}
            className="w-4 h-4"
          />
        ))}
      </div>

      <div className="flex gap-2 pt-2 border-t border-gray-100">
        <button
          onClick={() => navigate(`/dashboard/social/posts/${post.id}/edit`)}
          className="flex-1 text-sm text-indigo-600 hover:bg-indigo-50 rounded-lg py-1.5 transition"
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          className="flex-1 text-sm text-red-600 hover:bg-red-50 rounded-lg py-1.5 transition"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default PostCard;