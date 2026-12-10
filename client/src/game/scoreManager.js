export const SCORE_RULES = {
  NORMAL_APPLE: 10,
  GOLDEN_APPLE: 50,
  MEGA_APPLE: 75,
  TIME_APPLE: 40,
  MYSTERY_APPLE: 100,
  LEVEL_BASE_CLEAR: 100,
  NO_REVIVE_BONUS: 100,
  PERFECT_RUN_BONUS: 250,
  KEY_OR_RESCUE: 75,
  UNUSED_MOVE_MULTIPLIER: 10,
};

export function getAppleScore(type = "normal") {
  switch (type) {
    case "golden":
      return SCORE_RULES.GOLDEN_APPLE;
    case "mega":
      return SCORE_RULES.MEGA_APPLE;
    case "time":
      return SCORE_RULES.TIME_APPLE;
    case "mystery":
      return SCORE_RULES.MYSTERY_APPLE;
    default:
      return SCORE_RULES.NORMAL_APPLE;
  }
}

export function getAppleEffect(apple, levelId = 1, moves = 0) {
  const type = apple?.type || "normal";

  if (type === "mega") {
    return {
      type: "mega",
      growth: 2,
      extraMoves: 0,
      score: SCORE_RULES.MEGA_APPLE,
      label: "MEGA APPLE! +2 Worm Length & +75 Pts",
      icon: "🍇",
    };
  }

  if (type === "time") {
    return {
      type: "time",
      growth: 1,
      extraMoves: 5,
      score: SCORE_RULES.TIME_APPLE,
      label: "CHRONO APPLE! +5 Extra Moves & +40 Pts",
      icon: "⏳",
    };
  }

  if (type === "mystery") {
    const roll = (levelId + moves + (apple.row || 0) + (apple.col || 0)) % 3;
    if (roll === 0) {
      return {
        type: "mystery",
        growth: 2,
        extraMoves: 0,
        score: SCORE_RULES.MYSTERY_APPLE,
        label: "MYSTERY BOOST! +2 Worm Length & +100 Pts",
        icon: "🎁",
      };
    }
    if (roll === 1) {
      return {
        type: "mystery",
        growth: 1,
        extraMoves: 4,
        score: SCORE_RULES.MYSTERY_APPLE,
        label: "MYSTERY TIME! +4 Extra Moves & +100 Pts",
        icon: "🎁",
      };
    }
    return {
      type: "mystery",
      growth: 1,
      extraMoves: 0,
      score: 150,
      label: "MYSTERY JACKPOT! +150 Bonus Score",
      icon: "🎁",
    };
  }

  if (type === "golden") {
    return {
      type: "golden",
      growth: 1,
      extraMoves: 0,
      score: SCORE_RULES.GOLDEN_APPLE,
      label: "GOLDEN APPLE! +50 Pts",
      icon: "🌟",
    };
  }

  return {
    type: "normal",
    growth: 1,
    extraMoves: 0,
    score: SCORE_RULES.NORMAL_APPLE,
    label: "",
    icon: "✨",
  };
}

export function calculateLevelCompletionScore({
  baseScore = 0,
  moves = 0,
  moveLimit = 40,
  revivesUsed = 0,
  restartsUsed = 0,
  hintsUsed = 0,
}) {
  let total = baseScore + SCORE_RULES.LEVEL_BASE_CLEAR;

  if (revivesUsed === 0) {
    total += SCORE_RULES.NO_REVIVE_BONUS;
  }

  if (revivesUsed === 0 && restartsUsed === 0 && hintsUsed === 0) {
    total += SCORE_RULES.PERFECT_RUN_BONUS;
  }

  if (moveLimit && moves <= moveLimit) {
    total += (moveLimit - moves) * SCORE_RULES.UNUSED_MOVE_MULTIPLIER;
  }

  return total;
}

export function calculateStars({ moves = 0, moveLimit = 40, revivesUsed = 0 }) {
  const parMoves = Math.max(12, Math.floor(moveLimit * 0.65));
  if (revivesUsed === 0 && moves <= parMoves) return 3;
  if (moves <= moveLimit) return 2;
  return 1;
}
