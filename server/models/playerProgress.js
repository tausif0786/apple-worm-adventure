
import mongoose from "mongoose";

const completedLevelSchema = new mongoose.Schema(
  {
    levelId: {
      type: Number,
      required: true
    },

    score: {
      type: Number,
      default: 0
    },

    stars: {
      type: Number,
      default: 0,
      min: 0,
      max: 3
    },

    moves: {
      type: Number,
      default: 0
    },

    apples: {
      type: Number,
      default: 0
    },

    completedAt: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const playerProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },

    currentLevel: {
      type: Number,
      default: 1,
      min: 1
    },

    totalScore: {
      type: Number,
      default: 0
    },

    totalStars: {
      type: Number,
      default: 0
    },

    coins: {
      type: Number,
      default: 0
    },

    applesCollected: {
      type: Number,
      default: 0
    },

    completedLevels: {
      type: [completedLevelSchema],
      default: []
    },

    rewardedAdsWatched: {
      type: Number,
      default: 0
    },

    bestStreak: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

const PlayerProgress = mongoose.model(
  "PlayerProgress",
  playerProgressSchema
);

export default PlayerProgress;
