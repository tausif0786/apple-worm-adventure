import mongoose from "mongoose";

const gameSessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    levelId: { type: Number, required: true, min: 1 },
    startTime: { type: Date, default: Date.now },
    initialState: { type: mongoose.Schema.Types.Mixed, default: {} },
    checkpointState: { type: mongoose.Schema.Types.Mixed, default: {} },
    checkpointMove: { type: Number, default: 0 },
    checkpointScore: { type: Number, default: 0 },
    checkpointTimestamp: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["active", "completed", "failed", "abandoned"],
      default: "active",
    },
    revivesUsed: { type: Number, default: 0 },
    doubleScoreUsed: { type: Boolean, default: false },
    doubleCoinsUsed: { type: Boolean, default: false },
    extraMovesUsed: { type: Number, default: 0 },
    hintsUsed: { type: Number, default: 0 },
    boostersUsed: { type: Number, default: 0 },
    finalScore: { type: Number, default: 0 },
    coinsEarned: { type: Number, default: 0 },
  },
  { timestamps: true },
);

const GameSession = mongoose.model("GameSession", gameSessionSchema);

export default GameSession;
