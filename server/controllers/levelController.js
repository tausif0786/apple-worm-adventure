
import Level from "../models/level.js";
import PlayerProgress from "../models/playerProgress.js";

export const getAllLevels = async (req, res) => {
  try {
    const levels = await Level.find()
      .select("-__v")
      .sort({ levelId: 1 });

    const progress = await PlayerProgress.findOne({
      userId: req.user._id
    });

    const currentLevel = progress?.currentLevel || 1;

    const completedLevels = progress?.completedLevels || [];

    const formattedLevels = levels.map((level) => {
      const completed = completedLevels.find(
        (item) => item.levelId === level.levelId
      );

      return {
        ...level.toObject(),

        unlocked: level.levelId <= currentLevel,

        completed: Boolean(completed),

        bestScore: completed?.score || 0,

        bestMoves: completed?.moves || 0,

        stars: completed?.stars || 0
      };
    });

    return res.status(200).json({
      success: true,
      totalLevels: formattedLevels.length,
      currentLevel,
      levels: formattedLevels
    });

  } catch (error) {
    console.error("Get Levels Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch levels"
    });
  }
};
