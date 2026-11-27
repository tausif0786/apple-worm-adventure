import PlayerProgress from "../models/playerProgress.js";

export const getMyProgress = async (req, res) => {
  try {
    let progress = await PlayerProgress.findOne({
      userId: req.user._id
    });

    if (!progress) {
      progress = await PlayerProgress.create({
        userId: req.user._id
      });
    }

    return res.status(200).json({
      success: true,
      message: "Player progress fetched successfully",
      progress
    });
  } catch (error) {
    console.error("Get Progress Error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch player progress"
    });
  }
};