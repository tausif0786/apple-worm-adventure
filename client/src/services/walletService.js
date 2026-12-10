import { apiRequest } from "./apiClient";

export function fetchWalletAndHistory() {
  return apiRequest("/rewards/history");
}

export function spendCoins(item) {
  return apiRequest("/rewards/spend", {
    method: "POST",
    body: JSON.stringify({ item }),
  });
}
