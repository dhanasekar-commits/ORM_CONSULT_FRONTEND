import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createPost, updatePost, uploadMedia, publishPostNow } from "../services/postService";
import { PLATFORMS } from "../services/platformService";
import { toDatetimeLocalValue } from "../utils/dateFormatter";

// Pass an existing `post` object to edit, or omit it to create a new post
const PostForm = ({ post = null }) => {
  const navigate = useNavigate();
  const isEditMode = !!post;

  const [content, setContent] = useState(post?.content || "");
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(post?.media_url || null);
  const [selectedPlatforms, setSelectedPlatforms] = useState(post?.platforms || []);
  const [scheduledAt, setScheduledAt] = useState(
    post?.scheduled_at ? toDatetimeLocalValue(post.scheduled_at) : ""
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    if (!mediaFile) return;
    const objectUrl = URL.createObjectURL(mediaFile);
    setMediaPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [mediaFile]);

  const togglePlatform = (platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  const handleSubmit = async (e, status = "scheduled") => {
    e.preventDefault();
    setError("");

    if (!content.trim()) {
      setError("Post content cannot be empty.");
      return;
    }
    if (selectedPlatforms.length === 0) {
      setError("Select at least one platform.");
      return;
    }
    if (status === "scheduled" && !scheduledAt) {
      setError("Pick a date and time to schedule this post.");
      return;
    }

    setSubmitting(true);
    try {
      let mediaUrl = post?.media_url || null;
      if (mediaFile) {
        mediaUrl = await uploadMedia(mediaFile);
      }

      const payload = {
        content,
        status,
        platforms: selectedPlatforms,
        media_url: mediaUrl,
        scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      };

      if (isEditMode) {
        await updatePost(post.id, payload);
      } else {
        await createPost(payload);
      }
      navigate("/dashboard/social/posts");
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong while saving the post.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePostNow = async (e) => {
    e.preventDefault();
    setError("");

    if (!content.trim()) {
      setError("Post content cannot be empty.");
      return;
    }
    if (selectedPlatforms.length === 0) {
      setError("Select at least one platform.");
      return;
    }

    setPosting(true);
    try {
      let mediaUrl = post?.media_url || null;
      if (mediaFile) {
        mediaUrl = await uploadMedia(mediaFile);
      }

      const payload = {
        content,
        status: "draft",
        platforms: selectedPlatforms,
        media_url: mediaUrl,
        scheduled_at: null,
      };

      const savedPost = isEditMode
        ? await updatePost(post.id, payload)
        : await createPost(payload);

      await publishPostNow(savedPost.id);
      navigate("/dashboard/social/posts");
    } catch (err) {
      setError(err.response?.data?.detail || "Something went wrong while posting.");
    } finally {
      setPosting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-md p-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        {isEditMode ? "Edit Post" : "Create New Post"}
      </h2>

      {error && (
        <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <form className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            placeholder="What do you want to share?"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Media (optional)</label>
          <input
            type="file"
            accept="image/*,video/*"
            onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:text-indigo-600 file:text-sm hover:file:bg-indigo-100"
          />
          {mediaPreview && (
            <img
              src={mediaPreview}
              alt="Preview"
              className="mt-3 max-h-48 rounded-lg border border-gray-200 object-cover"
            />
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Platforms</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((platform) => {
              const active = selectedPlatforms.includes(platform);
              return (
                <button
                  type="button"
                  key={platform}
                  onClick={() => togglePlatform(platform)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm capitalize transition ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-gray-600 border-gray-300 hover:border-indigo-400"
                  }`}
                >
                  <img src={`/icons/${platform}.svg`} alt={platform} className="w-4 h-4" />
                  {platform}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Schedule for</label>
          <input
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            disabled={submitting || posting}
            onClick={(e) => handleSubmit(e, "draft")}
            className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-lg transition disabled:opacity-60"
          >
            Save as Draft
          </button>
          <button
            type="button"
            disabled={submitting || posting}
            onClick={(e) => handleSubmit(e, "scheduled")}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2.5 rounded-lg transition disabled:opacity-60"
          >
            {submitting ? "Saving..." : isEditMode ? "Update & Schedule" : "Schedule Post"}
          </button>
          <button
            type="button"
            disabled={submitting || posting}
            onClick={handlePostNow}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-2.5 rounded-lg transition disabled:opacity-60"
          >
            {posting ? "Posting..." : "Post Now"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostForm;