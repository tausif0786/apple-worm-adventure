import { apiRequest, setAuthToken } from "./apiClient";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function registerPlayer({ name, email, password }) {
  const cleanName = String(name || "").trim();
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  const rawPassword = String(password || "");

  if (!cleanName) {
    throw new Error("Apna naam enter karein.");
  }
  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error("Valid email address enter karein (jaise name@gmail.com).");
  }
  if (rawPassword.length < 6) {
    throw new Error("Password kam se kam 6 characters ka hona chahiye.");
  }

  const data = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: cleanName,
      email: cleanEmail,
      password: rawPassword,
    }),
  });
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function loginPlayer({ email, password }) {
  const cleanEmail = String(email || "")
    .trim()
    .toLowerCase();
  const rawPassword = String(password || "");

  if (!EMAIL_REGEX.test(cleanEmail)) {
    throw new Error("Valid email address enter karein.");
  }
  if (!rawPassword) {
    throw new Error("Password enter karein.");
  }

  const data = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: cleanEmail,
      password: rawPassword,
    }),
  });
  if (data.token) setAuthToken(data.token);
  return data;
}

export async function fetchCurrentPlayer() {
  return apiRequest("/auth/me");
}

export async function logoutPlayer() {
  try {
    await apiRequest("/auth/logout", { method: "POST" });
  } finally {
    setAuthToken("");
  }
}
