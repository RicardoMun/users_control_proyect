import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { isAuthenticated } from "../services/auth";

export default function ProtectedRoute() {
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const ok = await isAuthenticated();
      if (!mounted) return;
      setAuthed(ok);
      setLoading(false);
    })();
    return () => (mounted = false);
  }, []);

  if (loading) return <div className="p-4">Cargando...</div>;
  if (!authed) return <Navigate to="/login" replace />;
  return <Outlet />;
}