import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "@/stores/auth";

export function RequireAdmin() {
  const { isSuperAdmin, roles } = useAuthStore();
  const isAdmin = isSuperAdmin || roles.includes("ORG_ADMIN");

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
