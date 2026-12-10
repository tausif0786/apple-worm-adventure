import { apiRequest } from "./apiClient";

export function fetchEconomyConfig() {
  return apiRequest("/economy/config");
}

export function claimDailyStreakReward() {
  return apiRequest("/rewards/daily-streak", { method: "POST" });
}

export function fetchAdminEconomyAudit() {
  return apiRequest("/admin/economy/audit");
}

export function updateAdminEconomyConfig(payload) {
  return apiRequest("/admin/economy/config", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
