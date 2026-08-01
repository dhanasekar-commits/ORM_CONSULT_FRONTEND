import { useState, useEffect, useCallback } from "react";
import { getPosts, deletePost as deletePostApi } from "../services/postService";

// Centralizes post list state so any component can reuse fetch/delete/refresh
// logic instead of duplicating it (used by PostList, PostCalendar, Dashboard, etc.)
export const usePosts = (initialFilters = {}) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(initialFilters);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getPosts(filters);
      setPosts(data);
    } catch (err) {
      setError("Could not load posts. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const removePost = async (postId) => {
    const previousPosts = posts;
    setPosts((prev) => prev.filter((p) => p.id !== postId));
    try {
      await deletePostApi(postId);
    } catch (err) {
      setError("Failed to delete post. Restoring list.");
      setPosts(previousPosts);
    }
  };

  return {
    posts,
    loading,
    error,
    filters,
    setFilters,
    refetch: fetchPosts,
    removePost,
  };
};