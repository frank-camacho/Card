import axios from "axios";

const API_BASE_URL =
  (import.meta as any)?.env?.VITE_API_BASE_URL ?? "http://localhost:3000/api";

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

export function setAuthToken(token: string | null) {
  if (token) {
    http.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete http.defaults.headers.common["Authorization"];
  }
}

http.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("API error:", err?.response ?? err);
    return Promise.reject(err);
  }
);
