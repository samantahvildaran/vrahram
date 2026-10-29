import { Navigate, Outlet } from "react-router-dom";
import { getAuthToken, getUser, isAgencyContext } from "@/api";

export default function GuestRoute() {
  const token = getAuthToken();

  if (token) {
    const user=getUser(); return <Navigate to={isAgencyContext(user)?"/agency/dashboard":"/admin/dashboard"} replace />;
  }

  return <Outlet />;
}
