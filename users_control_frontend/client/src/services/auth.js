import api from "./api";

export async function isAuthenticated() {
  const token = localStorage.getItem("token");
  if (!token) return false;
  try {
    
    await api.get("/auth/me");
    return true;
  } catch (err) {
    localStorage.removeItem("token", err);
    return false;
  }
}