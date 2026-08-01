import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getPost } from "../services/postService";
import PostForm from "./PostForm";

// PostForm takes an optional `post` prop to switch between create/edit mode,
// but the original app mounted <PostForm /> directly at /posts/:id/edit with
// no wrapper reading the :id param -- so the edit route always rendered a
// blank "create" form instead of the post being edited. This wrapper is the
// fix: it reads :id, fetches that post, and only then renders PostForm.
// /posts/new (no :id) renders straight through as create mode, same as before.
function PostFormPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getPost(id)
      .then(setPost)
      .catch(() => setError("Could not load that post."))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="text-sm text-gray-500">Loading…</p>;
  if (error) return <p className="text-sm text-red-600">{error}</p>;

  return <PostForm post={post} />;
}

export default PostFormPage;
