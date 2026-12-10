import mongoose from "mongoose";

const rewardTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    gameId: {
      type: String,
      default: () => process.env.GAME_NAME || "APPLE WORM ADVENTURE",
    },
    levelId: { type: Number, default: 1 },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GameSession",
      default: null,
    },
    rewardType: {
      type: String,
      required: true,
      enum: [
        "REVIVE",
        "DOUBLE_SCORE",
        "DOUBLE_COINS",
        "EXTRA_MOVES",
        "HINT",
        "BOOSTER",
        "DAILY_REWARD",
        "LEVEL_COMPLETION",
      ],
    },
    amount: { type: Number, default: 0 },
    multiplier: { type: Number, default: 1 },
    source: {
      type: String,
      enum: ["REWARDED_AD", "GAMEPLAY", "DAILY_STREAK", "ADMIN"],
      default: "REWARDED_AD",
    },
    adProvider: { type: String, default: "VELoopAdAdapter" },
    adEventId: { type: String, unique: true, sparse: true },
    status: {
      type: String,
      enum: ["REQUESTED", "VERIFIED", "GRANTED", "REJECTED", "EXPIRED"],
      default: "GRANTED",
    },
  },
  { timestamps: true },
);

const RewardTransaction = mongoose.model(
  "RewardTransaction",
  rewardTransactionSchema,
);

export default RewardTransaction;
