import { createContext, useContext, useEffect, useState } from "react";
import apiClient from "../api/axiosClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("wc_user");
    return stored ? JSON.parse(stored) : null;
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("wc_token");

    if (!token) {
      setLoading(false);
      return;
    }

    // Verify the stored token is still valid
    apiClient
      .get("/api/auth/me")
      .then((res) => {
        setUser(res.data);
        localStorage.setItem("wc_user", JSON.stringify(res.data));
      })
      .catch(() => {
        localStorage.removeItem("wc_token");
        localStorage.removeItem("wc_user");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  function persistSession(data) {
    localStorage.setItem("wc_token", data.access_token);
    localStorage.setItem("wc_user", JSON.stringify(data.user));
    setUser(data.user);
  }

  async function login(email, password) {
    const res = await apiClient.post("/api/auth/login", {
      email,
      password,
    });

    persistSession(res.data);
    return res.data.user;
  }

  async function register(name, email, password) {
    const res = await apiClient.post("/api/auth/register", {
      name,
      email,
      password,
    });

    persistSession(res.data);
    return res.data.user;
  }

  function logout() {
    localStorage.removeItem("wc_token");
    localStorage.removeItem("wc_user");
    setUser(null);
  }

  function updateUser(data) {
    // Used after a profile/avatar update -- keeps context + localStorage in
    // sync with whatever the backend just returned, without a full re-login.
    localStorage.setItem("wc_user", JSON.stringify(data));
    setUser(data);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return ctx;
}