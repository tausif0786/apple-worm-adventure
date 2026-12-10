import { apiRequest } from "./apiClient";

export function startServerGameSession(levelId) {
  return apiRequest("/games/start", {
    method: "POST",
    body: JSON.stringify({ levelId }),
  });
}

export function syncServerCheckpoint(sessionId, payload) {
  return apiRequest(`/games/${sessionId}/checkpoint`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function completeServerGameSession(sessionId, payload) {
  return apiRequest(`/games/${sessionId}/complete`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchPlayerProgress() {
  return apiRequest("/progress/me");
}

export function fetchServerLevels() {
  return apiRequest("/levels");
}

export function fetchGlobalLeaderboard() {
  return apiRequest("/leaderboard");
}
