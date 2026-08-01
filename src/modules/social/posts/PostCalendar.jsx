import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { getPosts } from "../services/postService";
import { getMonthMatrix, isSameDay } from "../utils/dateFormatter";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const PostCalendar = () => {
  const navigate = useNavigate();
  const today = new Date();

  const [currentDate, setCurrentDate] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  useEffect(() => {
    const fetchMonthPosts = async () => {
      setLoading(true);
      try {
        const from = new Date(year, month, 1).toISOString();
        const to = new Date(year, month + 1, 0, 23, 59, 59).toISOString();
        const data = await getPosts({ from, to });
        setPosts(data);
      } catch (err) {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchMonthPosts();
  }, [year, month]);

  const matrix = useMemo(() => getMonthMatrix(year, month), [year, month]);

  const postsForDay = (day) => {
    if (!day) return [];
    return posts.filter((p) => p.scheduled_at && isSameDay(new Date(p.scheduled_at), day));
  };

  const goToPreviousMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const goToNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={goToPreviousMonth}
          className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50"
        >
          ← Prev
        </button>
        <h2 className="text-lg font-semibold text-gray-800">
          {currentDate.toLocaleString(undefined, { month: "long", year: "numeric" })}
        </h2>
        <button
          onClick={goToNextMonth}
          className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 hover:bg-gray-50"
        >
          Next →
        </button>
      </div>

      {loading && <p className="text-sm text-gray-500 mb-2">Loading calendar...</p>}

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-gray-500 mb-2">
        {WEEKDAYS.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {matrix.flat().map((day, index) => {
          const dayPosts = postsForDay(day);
          const isToday = day && isSameDay(day, today);

          return (
            <div
              key={index}
              className={`min-h-24 rounded-lg border p-1.5 text-left ${
                day ? "bg-white border-gray-200" : "bg-transparent border-transparent"
              } ${isToday ? "ring-2 ring-indigo-400" : ""}`}
            >
              {day && (
                <>
                  <div className="text-xs text-gray-500 mb-1">{day.getDate()}</div>
                  <div className="space-y-1">
                    {dayPosts.slice(0, 2).map((post) => (
                      <div
                        key={post.id}
                        onClick={() => navigate(`/dashboard/social/posts/${post.id}/edit`)}
                        className="text-[11px] truncate bg-indigo-50 text-indigo-700 rounded px-1.5 py-0.5 cursor-pointer hover:bg-indigo-100"
                        title={post.content}
                      >
                        {post.content}
                      </div>
                    ))}
                    {dayPosts.length > 2 && (
                      <div className="text-[11px] text-gray-400">+{dayPosts.length - 2} more</div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PostCalendar;