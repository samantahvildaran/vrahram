import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getAuthToken } from "@/api";

export default function ProtectedRoute() {
  const location = useLocation();
  const token = getAuthToken();

  if (!token) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  return <Outlet />;
}
