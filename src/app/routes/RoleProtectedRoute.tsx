import { Navigate } from "react-router-dom";
import type { JSX } from "react";
import { decodeToken, getRoleFromPayload, type AppRole } from "../../shared/utils/jwt";

interface Props {
  allow: AppRole[];
  children: JSX.Element;
}

export default function RoleProtectedRoute({ allow, children }: Props) {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  try {
    const decoded = decodeToken(token);
    const role = getRoleFromPayload(decoded);

    if (!allow.includes(role)) {
      return <Navigate to="/login" replace />;
    }

    return children;
  } catch {
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }
}
