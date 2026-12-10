import mongoose from "mongoose";

const adOpportunitySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "GameSession",
      default: null,
    },
    levelId: { type: Number, default: 1 },
    placement: {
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
      ],
    },
    status: {
      type: String,
      enum: [
        "OFFERED",
        "REQUESTED",
        "AD_STARTED",
        "AD_COMPLETED",
        "VERIFYING",
        "VERIFIED",
        "GRANTED",
        "REJECTED",
        "EXPIRED",
      ],
      default: "REQUESTED",
    },
    adProvider: { type: String, default: "VELoopAdAdapter" },
    adEventId: { type: String, default: null },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 5 * 60 * 1000),
    },
  },
  { timestamps: true },
);

const AdOpportunity = mongoose.model("AdOpportunity", adOpportunitySchema);

export default AdOpportunity;
