import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { TOKEN } from "@/api/client";

export function ProtectedRoute({ children }: { children: ReactNode }) {
  return localStorage.getItem(TOKEN) ? (
    children
  ) : (
    <Navigate to="/auth" replace />
  );
}
