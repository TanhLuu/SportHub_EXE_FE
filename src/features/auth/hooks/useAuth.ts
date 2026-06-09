// src/features/auth/hooks/useAuth.ts
import { authApi } from "../api/authApi";

export const useAuth = () => {
  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });

    const { accessToken, refreshToken } = res.data;

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);

    return res.data;
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");
    if (refreshToken) {
      await authApi.logout(refreshToken);
    }
    localStorage.clear();
  };

  return { login, logout };
};
