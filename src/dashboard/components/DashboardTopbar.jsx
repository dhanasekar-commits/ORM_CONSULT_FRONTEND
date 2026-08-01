import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

function DashboardTopbar() {
  const { user, logout } = useAuth();
  const displayName =
  [user?.first_name, user?.last_name].filter(Boolean).join(" ") ||
  user?.name ||
  "";

const initial = displayName.charAt(0).toUpperCase() || "?";

  return (
    <header className="flex items-center justify-between border-b border-gray-100 bg-white/80 px-6 py-4 backdrop-blur-sm">
      <Link to="/" className="flex items-center">
        <img src="/icons/orm_logo.png"
             alt="logo"
             className="w-13 h-13"></img>
        <span className="text-lg font-semibold tracking-tight text-gray-900">
          ORM <span className="text-primary-600">Consult</span>
        </span>
      </Link>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2.5 sm:flex">
  {user?.avatar_url ? (
    <img
      src={`http://127.0.0.1:8000${user.avatar_url}`}
      alt="Profile"
      className="h-9 w-9 rounded-full object-cover border border-gray-200"
    />
  ) : (
    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-100 text-sm font-semibold text-primary-700">
      {initial}
    </span>
  )}

  <span className="text-sm text-gray-600">
    {displayName}
  </span>
</div>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={14} />
          Log out
        </button>
      </div>
    </header>
  );
}

export default DashboardTopbar;
