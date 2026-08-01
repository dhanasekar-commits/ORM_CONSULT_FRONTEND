import { useState, useEffect } from "react";
import { getPosts } from "../services/postService";
import DashboardStats from "./DashboardStats";
import UpcomingPosts from "./UpcomingPosts";

const Dashboard = () => {
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await getPosts();
        setAllPosts(data);
      } catch (err) {
        setAllPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = {
    scheduled: allPosts.filter((p) => p.status === "scheduled").length,
    published: allPosts.filter((p) => p.status === "published").length,
    draft: allPosts.filter((p) => p.status === "draft").length,
    failed: allPosts.filter((p) => p.status === "failed").length,
  };

  const upcoming = allPosts
    .filter((p) => p.status === "scheduled")
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at))
    .slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <h1 className="text-xl font-semibold text-gray-800">Dashboard</h1>
      <DashboardStats stats={stats} />
      <UpcomingPosts posts={upcoming} loading={loading} />
    </div>
  );
};

export default Dashboard;