import axios from "axios";

const apiBaseUrl =
  import.meta.env.VITE_API_URL?.trim().replace(/\/$/, "") ||
  "http://localhost:3000/api";

export const api = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
});

export function getApiErrorMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallback;
  }

  return fallback;
}
