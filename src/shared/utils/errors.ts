import axios from "axios";

/** Message sent by the API, or the fallback when there is none (network error, HTML page, ...). */
export const getErrorMessage = (error: unknown, fallback: string): string => {
  if (!axios.isAxiosError(error)) return fallback;

  const data = error.response?.data;
  const fieldErrors = data?.errors ? Object.values(data.errors).flat() : [];

  if (typeof fieldErrors[0] === "string") return fieldErrors[0];
  return typeof data?.message === "string" ? data.message : fallback;
};
