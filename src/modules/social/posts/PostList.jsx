import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { getPosts, deletePost } from "../services/postService";
import PostCard from "./PostCard";
import PostFilters from "./PostFilters";

const PostList = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ status: "all", platform: "" });

  const fetchPosts = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (filters.status !== "all") params.status = filters.status;
      if (filters.platform) params.platform = filters.platform;
      const data = await getPosts(params);
      setPosts(data);
    } catch (err) {
      setError("Could not load posts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const handleDelete = async (postId) => {
    const previousPosts = posts;
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    try {
      await deletePost(postId);
    } catch (err) {
      setError("Failed to delete post. Restoring list.");
      setPosts(previousPosts);
    }
  };

  const isEmpty = useMemo(() => !loading && posts.length === 0, [loading, posts]);

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Your Posts</h2>
        <Link
          to="/dashboard/social/posts/new"
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          + New Post
        </Link>
      </div>

      <PostFilters filters={filters} onChange={setFilters} />

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {loading && <p className="text-sm text-gray-500">Loading posts...</p>}

      {isEmpty && (
        <div className="text-center py-16 text-gray-400 text-sm">
          No posts found. Create your first one to get started.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} onDelete={handleDelete} />
        ))}
      </div>
    </div>
  );
};

export default PostList;