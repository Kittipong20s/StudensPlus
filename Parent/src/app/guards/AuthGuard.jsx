// src/app/guards/AuthGuard.jsx
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

export default function AuthGuard({ children }) {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!user) {
      navigate("/login", { replace: true, state: { from: location } });
    }
  }, [user, navigate, location]);

  if (!user) return null; // รอ redirect
  return children;
}