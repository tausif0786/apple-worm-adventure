import mongoose from "mongoose";

const economyConfigSchema = new mongoose.Schema(
  {
    configKey: { type: String, default: "default", unique: true },
    levelCompletionCoins: { type: Number, default: 25 },
    goldenAppleCoins: { type: Number, default: 10 },
    threeStarBonusCoins: { type: Number, default: 20 },
    dailyChallengeCoins: { type: Number, default: 100 },
    doubleCoinsMultiplier: { type: Number, default: 2 },
    doubleScoreMultiplier: { type: Number, default: 2 },
    reviveEnabled: { type: Boolean, default: true },
    doubleScoreEnabled: { type: Boolean, default: true },
    doubleCoinsEnabled: { type: Boolean, default: true },
    hintEnabled: { type: Boolean, default: true },
    extraMoves: { type: Number, default: 5 },
    maxRevivesPerLevel: { type: Number, default: 1 },
    maxDoubleScorePerLevel: { type: Number, default: 1 },
    maxDoubleCoinsPerLevel: { type: Number, default: 1 },
    maxExtraMovesPerLevel: { type: Number, default: 1 },
    maxRewardedPerSession: { type: Number, default: 5 },
    maxRewardedPerHour: { type: Number, default: 8 },
    maxRewardedAdsPerDay: { type: Number, default: 15 },
    minSecondsBetweenRewardedAds: { type: Number, default: 15 },
    hintCostCoins: { type: Number, default: 50 },
    boosterCostCoins: { type: Number, default: 100 },
    extraUndoCostCoins: { type: Number, default: 40 },
  },
  { timestamps: true },
);

const EconomyConfig = mongoose.model("EconomyConfig", economyConfigSchema);

export default EconomyConfig;
