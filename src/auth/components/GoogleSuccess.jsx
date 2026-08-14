import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import apiClient from "../../api/axiosClient.js";

function GoogleSuccess() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    // Set the token temporarily in localStorage so apiClient picks it up
    localStorage.setItem("wc_token", token);

    // Fetch user details
    apiClient
      .get("/api/auth/me")
      .then((res) => {
        localStorage.setItem("wc_user", JSON.stringify(res.data));
        // Use window.location.href to force AuthProvider to re-mount and pick up the new localStorage values
        window.location.href = "/dashboard";
      })
      .catch((err) => {
        console.error("Failed to fetch user with token", err);
        localStorage.removeItem("wc_token");
        navigate("/login");
      });
  }, [token, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
        <p className="text-gray-600">Completing sign in...</p>
      </div>
    </div>
  );
}

export default GoogleSuccess;
