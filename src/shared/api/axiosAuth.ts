import axios, { type InternalAxiosRequestConfig } from "axios";
import { jwtDecode } from "jwt-decode";
import axiosClient from "./axiosClient";
import { API_CONFIG } from "../config/api";

interface RetriableRequest extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Refresh slightly early, so a token does not expire on its way to the server.
const EXPIRY_MARGIN_MS = 10_000;

// Shared by all requests that fail at the same time: the refresh token is rotated,
// so using it twice would sign the user out.
let refreshing: Promise<string> | null = null;

const requestNewAccessToken = async (): Promise<string> => {
  const { data } = await axiosClient.post("/auth/refresh-token", {
    refreshToken: localStorage.getItem("refreshToken"),
  });

  localStorage.setItem("accessToken", data.accessToken);
  localStorage.setItem("refreshToken", data.refreshToken);
  return data.accessToken;
};

const endSession = () => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
  window.location.href = "/login";
};

export const refreshAccessToken = (): Promise<string> => {
  refreshing ??= requestNewAccessToken()
    .catch((error) => {
      endSession();
      throw error;
    })
    .finally(() => {
      refreshing = null;
    });

  return refreshing;
};

/** Returns a token that is still valid, for connections that do not go through axios. */
export const getValidAccessToken = async (): Promise<string> => {
  const token = localStorage.getItem("accessToken");
  if (!token) return "";

  const { exp = 0 } = jwtDecode(token);
  return exp * 1000 - EXPIRY_MARGIN_MS > Date.now() ? token : refreshAccessToken();
};

// A separate instance: axiosClient must stay free of these interceptors,
// otherwise a rejected refresh call would wait for itself.
const axiosAuth = axios.create({
  baseURL: API_CONFIG.API_URL,
  headers: { "Content-Type": "application/json" },
});

axiosAuth.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

axiosAuth.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request: RetriableRequest | undefined = error.config;

    if (error.response?.status !== 401 || !request || request._retry) {
      return Promise.reject(error);
    }

    request._retry = true;
    await refreshAccessToken();
    return axiosAuth(request);
  }
);

export default axiosAuth;
