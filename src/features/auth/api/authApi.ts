// src/features/auth/api/authApi.ts
import axiosClient from "../../../shared/api/axiosClient";
import axiosAuth from "../../../shared/api/axiosAuth";

/* =======================
   LOGIN
======================= */

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAt: string;
}

/* =======================
   PASSWORD
======================= */

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export const authApi = {
  /* LOGIN */
  login: (data: LoginRequest) =>
    axiosClient.post<LoginResponse>("/auth/login", data),

  /* LOGOUT */
  logout: (refreshToken: string) =>
    axiosClient.post("/auth/logout", { refreshToken }),

  /* FORGOT PASSWORD */
  forgotPassword: (email: string) =>
    axiosClient.post("/auth/forgot-password", { email }),

  /* RESET PASSWORD */
  resetPassword: (token: string, newPassword: string) =>
    axiosClient.post("/auth/reset-password", {
      token,
      newPassword,
    }),

  /* CHANGE PASSWORD */
  changePassword: (data: ChangePasswordRequest) =>
    axiosAuth.post("/auth/change-password", data),
};
