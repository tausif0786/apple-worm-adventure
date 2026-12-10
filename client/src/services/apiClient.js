import { API_URL } from "../config/gameConfig";

const TOKEN_KEY = "aw_auth_token";

function resolveApiBaseUrl(rawUrl) {
  // Route local dev requests through Vite proxy (/api) so mobile & laptop never get blocked
  if (import.meta.env.DEV) {
    if (!rawUrl || rawUrl.startsWith("/")) return "/api";
    try {
      const parsed = new URL(rawUrl);
      if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
        return "/api";
      }
    } catch {
      return "/api";
    }
  }

  if (!rawUrl) {
    return `http://${window.location.hostname}:5000/api`;
  }
  return rawUrl.replace(/\/$/, "");
}

const RESOLVED_API_URL = resolveApiBaseUrl(API_URL);

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

export function setAuthToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function fetchWithRetry(url, fetchOptions, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: fetchOptions.signal || controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (networkErr) {
      clearTimeout(timeoutId);

      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        continue;
      }

      const err = new Error(
        networkErr?.name === "AbortError"
          ? "Server response mein zyada time lag raha hai. Dobara try karein."
          : "Server se connect nahi ho pa raha. Check karein ki backend terminal mein chalu hai.",
      );
      err.code = "NETWORK_ERROR";
      throw err;
    }
  }
}

export async function apiRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const response = await fetchWithRetry(`${RESOLVED_API_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = new Error(data.message || "Request failed");
    err.status = response.status;
    err.code = data.code;
    err.retryAfterSeconds = data.retryAfterSeconds;
    throw err;
  }

  return data;
}
