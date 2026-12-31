const envBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const API_BASE_URL = envBaseUrl || "https://localhost:7019";

if (!envBaseUrl) {
  console.warn("VITE_API_BASE_URL is not defined. Falling back to https://localhost:7019");
}

export const API_CONFIG = {
  BASE_URL: API_BASE_URL,
  API_URL: `${API_BASE_URL}/api`,
  TABLE_HUB: `${API_BASE_URL}/hubs/tables`,
};
