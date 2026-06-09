import { jwtDecode } from "jwt-decode";

export type AppRole = "SuperAdmin" | "Manager" | "Staff" | "Customer" | "Unknown";

export interface JwtPayload {
  sub?: string;
  role?: string;
  exp?: number;
  iss?: string;
  aud?: string;
  email?: string;
  username?: string;
  venueId?: string;
  [key: string]: any;
}

const ROLE_ALIASES: Record<string, AppRole> = {
  superadmin: "SuperAdmin",
  admin: "SuperAdmin",
  manager: "Manager",
  staff: "Staff",
  customer: "Customer",
};

export const decodeToken = (token: string): JwtPayload => {
  return jwtDecode<JwtPayload>(token);
};

export const getAccessToken = (): string | null => {
  return localStorage.getItem("accessToken");
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem("refreshToken");
};

export const normalizeRole = (rawRole?: string | null): AppRole => {
  if (!rawRole) return "Unknown";
  return ROLE_ALIASES[rawRole.trim().toLowerCase()] ?? "Unknown";
};

export const getRoleFromPayload = (payload?: JwtPayload | null): AppRole => {
  const rawRole =
    payload?.role ||
    payload?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
    payload?.["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role"];

  return normalizeRole(rawRole);
};

export const getVenueIdFromToken = (): string | null => {
  const token = localStorage.getItem("accessToken");
  if (!token) return null;
  try {
    const payload = decodeToken(token);
    return payload.venueId ?? null;
  } catch {
    return null;
  }
};
