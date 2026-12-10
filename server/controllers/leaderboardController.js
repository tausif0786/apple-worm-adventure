import PlayerProgress from "../models/playerProgress.js";

export const getLeaderboard = async (req, res) => {
  try {
    const allProgress = await PlayerProgress.find()
      .populate("userId", "name email")
      .sort({ totalScore: -1, totalStars: -1, updatedAt: 1 })
      .lean();

    const ranked = allProgress
      .filter((entry) => entry.userId)
      .map((entry, idx) => ({
        rank: idx + 1,
        userId: String(entry.userId._id),
        name: entry.userId.name,
        score: entry.totalScore,
        stars: entry.totalStars,
        levelsCompleted: entry.completedLevels?.length || 0,
      }));

    const currentUserId = String(req.user._id);
    const personalRank = ranked.find(
      (item) => item.userId === currentUserId,
    ) || {
      rank: ranked.length + 1,
      userId: currentUserId,
      name: req.user.name,
      score: 0,
      stars: 0,
      levelsCompleted: 0,
    };

    return res.status(200).json({
      success: true,
      leaderboard: ranked.slice(0, 50),
      personalRank,
    });
  } catch (error) {
    console.error("Leaderboard Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch leaderboard",
    });
  }
};
