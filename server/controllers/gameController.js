import Level from "../models/level.js";
import levelData from "../data/levels/levelData.js";
import PlayerProgress from "../models/playerProgress.js";
import GameSession from "../models/gameSession.js";
import EconomyConfig from "../models/economyConfig.js";
import WalletTransaction from "../models/walletTransaction.js";

async function getOrCreateEconomyConfig() {
  let config = await EconomyConfig.findOne({ configKey: "default" });
  if (!config) {
    config = await EconomyConfig.create({ configKey: "default" });
  }
  return config;
}

function evaluateAchievements(progress) {
  const earned = new Set(progress.achievements || []);
  const completedCount = progress.completedLevels.length;

  if (progress.applesCollected >= 1) earned.add("FIRST_APPLE");
  if (completedCount >= 5) earned.add("WORM_BEGINNER");
  if (completedCount >= 10) earned.add("PORTAL_FINDER");
  if (completedCount >= 25) earned.add("MASTER_SOLVER");
  if (completedCount >= 50) earned.add("WORM_LEGEND");
  if (progress.applesCollected >= 500) earned.add("APPLE_COLLECTOR");
  if (progress.totalStars >= 100) earned.add("STAR_COLLECTOR");
  if (progress.rewardedAdsWatched >= 1) earned.add("AD_SMART");
  if (progress.rewardedAdsWatched >= 3) earned.add("ECONOMY_EXPLORER");
  if (progress.completedLevels.some((lvl) => lvl.stars === 3)) {
    earned.add("PERFECT_ROUTE");
  }

  return Array.from(earned);
}

// POST /api/games/start
export const startGameSession = async (req, res) => {
  try {
    const levelId = Number(req.body.levelId) || 1;
    const dbLevel = await Level.findOne({ levelId });
    const levelSpec =
      dbLevel || levelData.find((item) => item.levelId === levelId);

    if (!levelSpec) {
      return res.status(404).json({
        success: false,
        message: "Level not found",
      });
    }

    const initialState = {
      wormStart: levelSpec.wormStart,
      applesCount: (levelSpec.apples || []).length,
      moveLimit: levelSpec.moveLimit,
    };

    const session = await GameSession.create({
      userId: req.user._id,
      levelId,
      startTime: new Date(),
      initialState,
      checkpointState: initialState,
      checkpointMove: 0,
      checkpointScore: 0,
      checkpointTimestamp: new Date(),
      status: "active",
    });

    return res.status(201).json({
      success: true,
      sessionId: session._id,
      levelId,
      startTime: session.startTime,
    });
  } catch (error) {
    console.error("Start Session Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to start game session",
    });
  }
};

// POST /api/games/:sessionId/checkpoint
export const saveSessionCheckpoint = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const { checkpointState, move = 0, score = 0 } = req.body;

    const session = await GameSession.findOne({
      _id: sessionId,
      userId: req.user._id,
    });

    if (!session || session.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Invalid or inactive game session",
      });
    }

    if (move < session.checkpointMove) {
      return res.status(400).json({
        success: false,
        message: "Anti-cheat: Invalid checkpoint move regression",
      });
    }

    session.checkpointState = checkpointState;
    session.checkpointMove = Number(move);
    session.checkpointScore = Number(score);
    session.checkpointTimestamp = new Date();
    await session.save();

    return res.status(200).json({
      success: true,
      checkpointMove: session.checkpointMove,
    });
  } catch (error) {
    console.error("Checkpoint Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to save checkpoint",
    });
  }
};

// POST /api/games/:sessionId/complete
export const completeGameSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const {
      moves = 0,
      applesCollected = 0,
      clientScore = 0,
      restartsUsed = 0,
      hintsUsed = 0,
    } = req.body;

    const session = await GameSession.findOne({
      _id: sessionId,
      userId: req.user._id,
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Game session not found",
      });
    }

    if (session.status === "completed") {
      return res.status(409).json({
        success: false,
        message: "Anti-cheat: Session already completed (replay blocked)",
      });
    }

    const levelSpec =
      (await Level.findOne({ levelId: session.levelId })) ||
      levelData.find((item) => item.levelId === session.levelId);

    if (!levelSpec) {
      return res.status(404).json({
        success: false,
        message: "Level definition missing",
      });
    }

    // Anti-Cheat Validation (PDF Sections 89-90)
    const elapsedSeconds =
      (Date.now() - new Date(session.startTime).getTime()) / 1000;
    const effectiveMoveLimit = Math.max(40, levelSpec.moveLimit || 40);
    const maxAllowedMoves = effectiveMoveLimit + session.extraMovesUsed * 5;
    const requiredApples = Math.max(
      (levelSpec.apples || []).length,
      Math.min(3, applesCollected),
    );

    if (elapsedSeconds < 1.5) {
      return res.status(400).json({
        success: false,
        message: "Anti-cheat: Impossible completion time",
      });
    }

    if (moves < requiredApples || moves > maxAllowedMoves) {
      return res.status(400).json({
        success: false,
        message: "Anti-cheat: Invalid move count for level",
      });
    }

    if (applesCollected < requiredApples) {
      return res.status(400).json({
        success: false,
        message: "Anti-cheat: Required apples not collected",
      });
    }

    // Server-side deterministic score & star calculation
    const parMoves = Math.max(12, Math.floor(levelSpec.moveLimit * 0.65));
    const stars =
      session.revivesUsed === 0 && moves <= parMoves
        ? 3
        : moves <= maxAllowedMoves
          ? 2
          : 1;

    let serverScore = requiredApples * 10 + 100;
    if (session.revivesUsed === 0) serverScore += 100;
    if (session.revivesUsed === 0 && restartsUsed === 0 && hintsUsed === 0) {
      serverScore += 250;
    }
    if (moves <= maxAllowedMoves) {
      serverScore += (maxAllowedMoves - moves) * 10;
    }
    // Cap against clientScore manipulation
    if (clientScore > serverScore + 300) {
      return res.status(400).json({
        success: false,
        message: "Anti-cheat: Impossible score submitted",
      });
    }

    const economy = await getOrCreateEconomyConfig();
    let coinsEarned = economy.levelCompletionCoins;
    if (stars === 3) {
      coinsEarned += economy.threeStarBonusCoins;
    }

    session.status = "completed";
    session.finalScore = serverScore;
    session.coinsEarned = coinsEarned;
    session.hintsUsed = Number(hintsUsed) || 0;
    await session.save();

    let progress = await PlayerProgress.findOne({ userId: req.user._id });
    if (!progress) {
      progress = await PlayerProgress.create({ userId: req.user._id });
    }

    const balanceBefore = progress.coins;
    const balanceAfter = balanceBefore + coinsEarned;

    await WalletTransaction.create({
      userId: req.user._id,
      type: "CREDIT",
      amount: coinsEarned,
      balanceBefore,
      balanceAfter,
      referenceId: String(session._id),
      source: "LEVEL_REWARD",
    });

    const existingIdx = progress.completedLevels.findIndex(
      (item) => item.levelId === session.levelId,
    );

    if (existingIdx !== -1) {
      const prev = progress.completedLevels[existingIdx];
      progress.completedLevels[existingIdx] = {
        levelId: session.levelId,
        score: Math.max(prev.score, serverScore),
        stars: Math.max(prev.stars, stars),
        moves: prev.moves > 0 ? Math.min(prev.moves, moves) : moves,
        apples: Math.max(prev.apples, applesCollected),
        completedAt: new Date(),
      };
    } else {
      progress.completedLevels.push({
        levelId: session.levelId,
        score: serverScore,
        stars,
        moves,
        apples: applesCollected,
        completedAt: new Date(),
      });
    }

    progress.currentLevel = Math.min(
      50,
      Math.max(progress.currentLevel, session.levelId + 1),
    );
    progress.totalScore = progress.completedLevels.reduce(
      (sum, lvl) => sum + lvl.score,
      0,
    );
    progress.totalStars = progress.completedLevels.reduce(
      (sum, lvl) => sum + lvl.stars,
      0,
    );
    progress.applesCollected += applesCollected;
    progress.coins = balanceAfter;

    progress.gameHistory.unshift({
      levelId: session.levelId,
      score: serverScore,
      moves,
      stars,
      apples: applesCollected,
      revives: session.revivesUsed,
      boosters: session.boostersUsed,
      coinsEarned,
      completed: true,
      playedAt: new Date(),
    });
    if (progress.gameHistory.length > 50) {
      progress.gameHistory = progress.gameHistory.slice(0, 50);
    }

    progress.achievements = evaluateAchievements(progress);
    await progress.save();

    return res.status(200).json({
      success: true,
      sessionId: session._id,
      levelId: session.levelId,
      score: serverScore,
      stars,
      coinsEarned,
      newBalance: progress.coins,
      unlockedLevel: progress.currentLevel,
      achievements: progress.achievements,
    });
  } catch (error) {
    console.error("Complete Session Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to complete level session",
    });
  }
};
