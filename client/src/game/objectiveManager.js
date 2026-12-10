import { isSameCell } from "./collision";

export function isPortalUnlocked({
  collected,
  targetAppleCount,
  objective = "reach_portal",
  wormLength = 3,
  targetLength = 0,
  hasKey = true,
  rescued = true,
}) {
  if (collected < targetAppleCount) return false;
  if (objective === "length" && wormLength < targetLength) return false;
  if (objective === "key_gate" && !hasKey) return false;
  if (objective === "rescue" && !rescued) return false;
  return true;
}

export function validatePortalCompletion({
  nextHead,
  portal,
  collected,
  targetAppleCount,
  objective = "reach_portal",
  wormLength = 3,
  targetLength = 0,
  hasKey = true,
  rescued = true,
  moves = 0,
  moveLimit = null,
}) {
  if (!portal || !isSameCell(nextHead, portal)) {
    return { reached: false, unlocked: false };
  }

  if (moveLimit && moves > moveLimit) {
    return { reached: true, unlocked: false, reason: "MOVE_LIMIT_EXCEEDED" };
  }

  const unlocked = isPortalUnlocked({
    collected,
    targetAppleCount,
    objective,
    wormLength,
    targetLength,
    hasKey,
    rescued,
  });

  return {
    reached: true,
    unlocked,
    reason: unlocked ? null : "OBJECTIVE_INCOMPLETE",
  };
}
