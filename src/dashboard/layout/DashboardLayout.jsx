import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar.jsx";
import DashboardTopbar from "../components/DashboardTopbar.jsx";

function DashboardLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <DashboardTopbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="relative flex-1 overflow-hidden bg-gray-50 p-6">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-30 [mask-image:radial-gradient(ellipse_70%_50%_at_20%_0%,#000_40%,transparent_100%)]" />
          <div className="relative">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
