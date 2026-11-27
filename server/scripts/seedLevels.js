
import dotenv from "dotenv";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import Level from "../models/level.js";
import levelData from "../data/levels/levelData.js";

dotenv.config();

const seedLevels = async () => {
  try {
    await connectDB();

    for (const level of levelData) {
      await Level.findOneAndUpdate(
        { levelId: level.levelId },
        { $set: level },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true
        }
      );
    }

    console.log(
      `Successfully seeded ${levelData.length} levels.`
    );

  } catch (error) {
    console.error("Level Seeding Error:", error.message);
    process.exitCode = 1;

  } finally {
    await mongoose.disconnect();
  }
};

seedLevels();
