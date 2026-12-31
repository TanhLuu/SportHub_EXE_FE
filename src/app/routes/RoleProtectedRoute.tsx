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

  const role = readRole(token);

  if (role === null) {
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }

  return allow.includes(role) ? children : <Navigate to="/login" replace />;
}

const readRole = (token: string): AppRole | null => {
  try {
    return getRoleFromPayload(decodeToken(token));
  } catch {
    return null;
  }
};
