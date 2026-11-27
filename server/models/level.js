
import mongoose from "mongoose";

const positionSchema = new mongoose.Schema(
  {
    x: { type: Number, required: true, min: 0 },
    y: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const levelSchema = new mongoose.Schema(
  {
    levelId: {
      type: Number,
      required: true,
      unique: true,
      min: 1
    },

    difficulty: {
      type: String,
      required: true,
      enum: ["tutorial", "easy", "medium", "hard", "expert"]
    },

    grid: {
      rows: { type: Number, required: true, min: 1 },
      columns: { type: Number, required: true, min: 1 }
    },

    wormStart: {
      type: positionSchema,
      required: true
    },

    apples: {
      type: [positionSchema],
      default: []
    },

    portal: {
      type: positionSchema,
      required: true
    },

    obstacles: {
      type: [
        new mongoose.Schema(
          {
            type: {
              type: String,
              required: true,
              enum: ["wall", "spike", "pit", "locked_gate", "moving_block"]
            },
            position: {
              type: positionSchema,
              required: true
            }
          },
          { _id: false }
        )
      ],
      default: []
    },

    moveLimit: {
      type: Number,
      required: true,
      min: 1
    },

    objective: {
      type: String,
      required: true,
      enum: [
        "reach_portal",
        "collect",
        "length",
        "key_gate",
        "limited_moves",
        "perfect_route",
        "rescue"
      ]
    }
  },
  { timestamps: true }
);

const Level = mongoose.model("Level", levelSchema);

export default Level;
