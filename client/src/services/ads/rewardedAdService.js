import { REWARD_STATES } from "../../economy/rewardTypes";
import { apiRequest } from "../apiClient";
import { runAdapterRewardedAd } from "./adProviderAdapter";

export async function executeRewardedAdFlow({
  placement,
  sessionId = null,
  levelId = 1,
  onStateChange,
}) {
  onStateChange?.(REWARD_STATES.REQUESTED);

  const opportunity = await apiRequest("/rewards/ad/opportunity", {
    method: "POST",
    body: JSON.stringify({
      placement,
      sessionId,
      levelId,
      adProvider: "VELoopAdAdapter",
    }),
  });

  onStateChange?.(REWARD_STATES.AD_STARTED);
  const providerResult = await runAdapterRewardedAd({
    placement,
    opportunityId: opportunity.opportunityId,
    verificationNonce: opportunity.verificationNonce,
  });

  if (!providerResult.completed) {
    onStateChange?.(REWARD_STATES.VERIFYING);
    try {
      await apiRequest("/rewards/ad/verify", {
        method: "POST",
        body: JSON.stringify({
          opportunityId: opportunity.opportunityId,
          adEventId: providerResult.adEventId,
          completed: false,
          adProvider: providerResult.adProvider,
        }),
      });
    } catch {
      // Expected backend rejection when user closes ad early
    }
    onStateChange?.(REWARD_STATES.REJECTED);
    throw new Error("Reward not completed. Watch the full ad to claim.");
  }

  onStateChange?.(REWARD_STATES.AD_COMPLETED);
  onStateChange?.(REWARD_STATES.VERIFYING);

  const verifiedReward = await apiRequest("/rewards/ad/verify", {
    method: "POST",
    body: JSON.stringify({
      opportunityId: opportunity.opportunityId,
      adEventId: providerResult.adEventId,
      completed: true,
      adProvider: providerResult.adProvider,
    }),
  });

  onStateChange?.(REWARD_STATES.VERIFIED);
  onStateChange?.(REWARD_STATES.GRANTED);
  return verifiedReward;
}
