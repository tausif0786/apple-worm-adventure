import crypto from "crypto";
import EconomyConfig from "../models/economyConfig.js";
import AdOpportunity from "../models/adOpportunity.js";
import RewardTransaction from "../models/rewardTransaction.js";
import WalletTransaction from "../models/walletTransaction.js";
import GameSession from "../models/gameSession.js";
import PlayerProgress from "../models/playerProgress.js";

const VALID_PLACEMENTS = [
  "REVIVE",
  "DOUBLE_SCORE",
  "DOUBLE_COINS",
  "EXTRA_MOVES",
  "HINT",
  "BOOSTER",
  "DAILY_REWARD",
];

export async function getOrCreateEconomyConfig() {
  let config = await EconomyConfig.findOne({ configKey: "default" });
  if (!config) {
    config = await EconomyConfig.create({ configKey: "default" });
  }
  return config;
}

async function getOrCreateProgress(userId) {
  let progress = await PlayerProgress.findOne({ userId });
  if (!progress) {
    progress = await PlayerProgress.create({ userId });
  }
  return progress;
}

function getStartOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

// GET /api/economy/config
export const getEconomyConfig = async (req, res) => {
  try {
    const config = await getOrCreateEconomyConfig();
    return res.status(200).json({
      success: true,
      config,
    });
  } catch (error) {
    console.error("Get Economy Config Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load economy configuration",
    });
  }
};

// PUT /api/admin/economy/config (Remote Economy Tuning - PDF Section 124)
export const updateEconomyConfig = async (req, res) => {
  try {
    const config = await getOrCreateEconomyConfig();
    const allowedFields = [
      "levelCompletionCoins",
      "goldenAppleCoins",
      "threeStarBonusCoins",
      "dailyChallengeCoins",
      "doubleCoinsMultiplier",
      "doubleScoreMultiplier",
      "reviveEnabled",
      "doubleScoreEnabled",
      "doubleCoinsEnabled",
      "hintEnabled",
      "extraMoves",
      "maxRevivesPerLevel",
      "maxDoubleScorePerLevel",
      "maxDoubleCoinsPerLevel",
      "maxExtraMovesPerLevel",
      "maxRewardedPerSession",
      "maxRewardedPerHour",
      "maxRewardedAdsPerDay",
      "minSecondsBetweenRewardedAds",
      "hintCostCoins",
      "boosterCostCoins",
      "extraUndoCostCoins",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        config[field] = req.body[field];
      }
    }

    await config.save();
    return res.status(200).json({
      success: true,
      message: "Economy configuration updated remotely",
      config,
    });
  } catch (error) {
    console.error("Update Economy Config Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update economy configuration",
    });
  }
};

// POST /api/rewards/ad/opportunity (or /request)
export const createAdOpportunity = async (req, res) => {
  try {
    const placement = (
      req.body.placement ||
      req.forcedPlacement ||
      ""
    ).toUpperCase();
    const sessionId = req.params.sessionId || req.body.sessionId || null;
    const levelId = Number(req.body.levelId) || 1;

    if (!VALID_PLACEMENTS.includes(placement)) {
      return res.status(400).json({
        success: false,
        message: "Invalid rewarded ad placement",
      });
    }

    const config = await getOrCreateEconomyConfig();

    // Feature toggle checks
    if (placement === "REVIVE" && !config.reviveEnabled) {
      return res.status(403).json({
        success: false,
        code: "FEATURE_DISABLED",
        message: "Revive via rewarded ad is currently disabled",
      });
    }
    if (placement === "DOUBLE_SCORE" && !config.doubleScoreEnabled) {
      return res.status(403).json({
        success: false,
        code: "FEATURE_DISABLED",
        message: "Double score is currently disabled",
      });
    }
    if (placement === "DOUBLE_COINS" && !config.doubleCoinsEnabled) {
      return res.status(403).json({
        success: false,
        code: "FEATURE_DISABLED",
        message: "Double coins is currently disabled",
      });
    }

    // 1. Daily Cap Check
    const startOfToday = getStartOfToday();
    const todayGrantedCount = await RewardTransaction.countDocuments({
      userId: req.user._id,
      source: "REWARDED_AD",
      status: "GRANTED",
      createdAt: { $gte: startOfToday },
    });

    if (todayGrantedCount >= config.maxRewardedAdsPerDay) {
      return res.status(429).json({
        success: false,
        code: "DAILY_LIMIT_REACHED",
        message: `Daily rewarded ad cap (${config.maxRewardedAdsPerDay}) reached`,
      });
    }

    // 2. Hourly Cap Check
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const hourlyGrantedCount = await RewardTransaction.countDocuments({
      userId: req.user._id,
      source: "REWARDED_AD",
      status: "GRANTED",
      createdAt: { $gte: oneHourAgo },
    });

    if (hourlyGrantedCount >= config.maxRewardedPerHour) {
      return res.status(429).json({
        success: false,
        code: "HOURLY_LIMIT_REACHED",
        message: "Hourly rewarded ad cap reached. Try again later.",
      });
    }

    // 3. Cooldown Check (minSecondsBetweenRewardedAds)
    const lastReward = await RewardTransaction.findOne({
      userId: req.user._id,
      source: "REWARDED_AD",
      status: "GRANTED",
    }).sort({ createdAt: -1 });

    if (lastReward) {
      const elapsedSec = Math.floor(
        (Date.now() - new Date(lastReward.createdAt).getTime()) / 1000,
      );
      if (elapsedSec < config.minSecondsBetweenRewardedAds) {
        const remaining = config.minSecondsBetweenRewardedAds - elapsedSec;
        return res.status(429).json({
          success: false,
          code: "COOLDOWN",
          retryAfterSeconds: remaining,
          message: `Cooldown active. Try again in ${remaining}s`,
        });
      }
    }

    // 4. Session & Per-Level Cap Check
    let session = null;
    if (sessionId) {
      session = await GameSession.findOne({
        _id: sessionId,
        userId: req.user._id,
      });

      if (!session) {
        return res.status(404).json({
          success: false,
          message: "Game session not found",
        });
      }

      const sessionAdCount = await RewardTransaction.countDocuments({
        userId: req.user._id,
        sessionId: session._id,
        source: "REWARDED_AD",
        status: "GRANTED",
      });

      if (sessionAdCount >= config.maxRewardedPerSession) {
        return res.status(429).json({
          success: false,
          code: "SESSION_LIMIT_REACHED",
          message: "Maximum rewarded ads for this session reached",
        });
      }

      if (
        placement === "REVIVE" &&
        session.revivesUsed >= config.maxRevivesPerLevel
      ) {
        return res.status(400).json({
          success: false,
          code: "LEVEL_CAP_REACHED",
          message: "Maximum revives per level reached",
        });
      }

      if (placement === "DOUBLE_SCORE" && session.doubleScoreUsed) {
        return res.status(400).json({
          success: false,
          code: "LEVEL_CAP_REACHED",
          message: "Double score already claimed for this level",
        });
      }

      if (placement === "DOUBLE_COINS" && session.doubleCoinsUsed) {
        return res.status(400).json({
          success: false,
          code: "LEVEL_CAP_REACHED",
          message: "Double coins already claimed for this level",
        });
      }

      if (
        placement === "EXTRA_MOVES" &&
        session.extraMovesUsed >= config.maxExtraMovesPerLevel
      ) {
        return res.status(400).json({
          success: false,
          code: "LEVEL_CAP_REACHED",
          message: "Extra moves already used for this level",
        });
      }
    }

    const opportunity = await AdOpportunity.create({
      userId: req.user._id,
      sessionId: session ? session._id : null,
      levelId: session ? session.levelId : levelId,
      placement,
      status: "REQUESTED",
      adProvider: req.body.adProvider || "VELoopAdAdapter",
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });

    const verificationNonce = crypto.randomBytes(12).toString("hex");

    return res.status(201).json({
      success: true,
      opportunityId: opportunity._id,
      placement: opportunity.placement,
      status: opportunity.status,
      expiresAt: opportunity.expiresAt,
      verificationNonce,
    });
  } catch (error) {
    console.error("Create Ad Opportunity Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to initialize rewarded ad opportunity",
    });
  }
};

// POST /api/rewards/ad/verify (and /claim)
export const verifyAndGrantAdReward = async (req, res) => {
  try {
    const {
      opportunityId,
      adEventId,
      completed = false,
      adProvider = "VELoopAdAdapter",
    } = req.body;

    if (!opportunityId || !adEventId) {
      return res.status(400).json({
        success: false,
        message: "opportunityId and adEventId are required",
      });
    }

    // 1. Idempotency Check (PDF Sections 47 & 70)
    const duplicateEvent = await RewardTransaction.findOne({ adEventId });
    if (duplicateEvent) {
      return res.status(409).json({
        success: false,
        code: "DUPLICATE_AD_EVENT",
        message: "Duplicate callback: Reward event already processed",
      });
    }

    const opportunity = await AdOpportunity.findOne({
      _id: opportunityId,
      userId: req.user._id,
    });

    if (!opportunity) {
      return res.status(404).json({
        success: false,
        message: "Ad opportunity not found",
      });
    }

    if (opportunity.status === "GRANTED") {
      return res.status(409).json({
        success: false,
        message: "Reward already granted for this opportunity",
      });
    }

    if (new Date() > new Date(opportunity.expiresAt)) {
      opportunity.status = "EXPIRED";
      await opportunity.save();
      return res.status(410).json({
        success: false,
        message: "Ad opportunity expired",
      });
    }

    // 2. Early Close / Incomplete Ad Check (PDF Section 69)
    if (!completed) {
      opportunity.status = "REJECTED";
      opportunity.adEventId = adEventId;
      await opportunity.save();

      await RewardTransaction.create({
        userId: req.user._id,
        levelId: opportunity.levelId,
        sessionId: opportunity.sessionId,
        rewardType: opportunity.placement,
        amount: 0,
        source: "REWARDED_AD",
        adProvider,
        adEventId,
        status: "REJECTED",
      });

      return res.status(400).json({
        success: false,
        code: "AD_NOT_COMPLETED",
        message: "Reward not completed. Watch full ad to claim reward.",
      });
    }

    const config = await getOrCreateEconomyConfig();
    const progress = await getOrCreateProgress(req.user._id);
    const session = opportunity.sessionId
      ? await GameSession.findOne({
          _id: opportunity.sessionId,
          userId: req.user._id,
        })
      : null;

    let grantedAmount = 0;
    let multiplier = 1;
    let rewardPayload = {};

    // 3. Server-Side Reward Calculation by Placement
    switch (opportunity.placement) {
      case "REVIVE": {
        if (!session) {
          return res.status(400).json({
            success: false,
            message: "Active session required for Revive",
          });
        }
        if (session.revivesUsed >= config.maxRevivesPerLevel) {
          return res.status(400).json({
            success: false,
            message: "Revive cap already reached for this level",
          });
        }
        session.revivesUsed += 1;
        session.status = "active";
        await session.save();
        grantedAmount = 1;
        rewardPayload = {
          revived: true,
          checkpointState: session.checkpointState,
          checkpointMove: session.checkpointMove,
          checkpointScore: session.checkpointScore,
        };
        break;
      }

      case "DOUBLE_SCORE": {
        if (!session || session.status !== "completed") {
          return res.status(400).json({
            success: false,
            message: "Completed session required for Double Score",
          });
        }
        if (session.doubleScoreUsed) {
          return res.status(400).json({
            success: false,
            message: "Double score already applied",
          });
        }
        multiplier = config.doubleScoreMultiplier;
        const addedScore = session.finalScore * (multiplier - 1);
        session.finalScore += addedScore;
        session.doubleScoreUsed = true;
        await session.save();

        const lvlEntry = progress.completedLevels.find(
          (l) => l.levelId === session.levelId,
        );
        if (lvlEntry && session.finalScore > lvlEntry.score) {
          lvlEntry.score = session.finalScore;
        }
        progress.totalScore = progress.completedLevels.reduce(
          (sum, item) => sum + item.score,
          0,
        );
        grantedAmount = addedScore;
        rewardPayload = {
          newScore: session.finalScore,
          addedScore,
          totalScore: progress.totalScore,
        };
        break;
      }

      case "DOUBLE_COINS": {
        multiplier = config.doubleCoinsMultiplier;
        const baseCoins = session?.coinsEarned || config.levelCompletionCoins;
        const bonusCoins = baseCoins * (multiplier - 1);

        if (session) {
          if (session.doubleCoinsUsed) {
            return res.status(400).json({
              success: false,
              message: "Double coins already applied",
            });
          }
          session.coinsEarned += bonusCoins;
          session.doubleCoinsUsed = true;
          await session.save();
        }

        const balanceBefore = progress.coins;
        const balanceAfter = balanceBefore + bonusCoins;
        progress.coins = balanceAfter;
        grantedAmount = bonusCoins;

        await WalletTransaction.create({
          userId: req.user._id,
          type: "CREDIT",
          amount: bonusCoins,
          balanceBefore,
          balanceAfter,
          referenceId: adEventId,
          source: "AD_REWARD",
        });

        rewardPayload = {
          coinsGranted: bonusCoins,
          newBalance: balanceAfter,
        };
        break;
      }

      case "EXTRA_MOVES": {
        if (!session) {
          return res.status(400).json({
            success: false,
            message: "Active session required for Extra Moves",
          });
        }
        if (session.extraMovesUsed >= config.maxExtraMovesPerLevel) {
          return res.status(400).json({
            success: false,
            message: "Extra moves cap reached",
          });
        }
        session.extraMovesUsed += 1;
        session.status = "active";
        await session.save();
        grantedAmount = config.extraMoves;
        rewardPayload = {
          extraMoves: config.extraMoves,
        };
        break;
      }

      case "HINT": {
        grantedAmount = 1;
        rewardPayload = { hintUnlocked: true };
        break;
      }

      case "BOOSTER": {
        if (session) {
          session.boostersUsed += 1;
          await session.save();
        }
        grantedAmount = 1;
        rewardPayload = { boosterUnlocked: true };
        break;
      }

      case "DAILY_REWARD": {
        const bonusCoins = config.dailyChallengeCoins;
        const balanceBefore = progress.coins;
        const balanceAfter = balanceBefore + bonusCoins;
        progress.coins = balanceAfter;
        grantedAmount = bonusCoins;

        await WalletTransaction.create({
          userId: req.user._id,
          type: "CREDIT",
          amount: bonusCoins,
          balanceBefore,
          balanceAfter,
          referenceId: adEventId,
          source: "DAILY_REWARD",
        });

        rewardPayload = {
          coinsGranted: bonusCoins,
          newBalance: balanceAfter,
        };
        break;
      }

      default:
        break;
    }

    opportunity.status = "GRANTED";
    opportunity.adEventId = adEventId;
    opportunity.adProvider = adProvider;
    await opportunity.save();

    const rewardTx = await RewardTransaction.create({
      userId: req.user._id,
      levelId: opportunity.levelId,
      sessionId: opportunity.sessionId,
      rewardType: opportunity.placement,
      amount: grantedAmount,
      multiplier,
      source: "REWARDED_AD",
      adProvider,
      adEventId,
      status: "GRANTED",
    });

    progress.rewardedAdsWatched += 1;
    const earnedSet = new Set(progress.achievements || []);
    earnedSet.add("AD_SMART");
    if (progress.rewardedAdsWatched >= 3) earnedSet.add("ECONOMY_EXPLORER");
    progress.achievements = Array.from(earnedSet);
    await progress.save();

    return res.status(200).json({
      success: true,
      message: "Reward verified and granted!",
      placement: opportunity.placement,
      transactionId: rewardTx._id,
      coinsBalance: progress.coins,
      ...rewardPayload,
    });
  } catch (error) {
    console.error("Verify Ad Reward Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to verify rewarded ad",
    });
  }
};

// POST /api/rewards/spend (Spend Coins on Hint, Booster, Extra Undo - PDF Section 56)
export const spendCoinsForUtility = async (req, res) => {
  try {
    const item = (req.body.item || "").toUpperCase();
    const config = await getOrCreateEconomyConfig();
    const costs = {
      HINT: config.hintCostCoins,
      BOOSTER: config.boosterCostCoins,
      EXTRA_UNDO: config.extraUndoCostCoins,
    };

    const cost = costs[item];
    if (!cost) {
      return res.status(400).json({
        success: false,
        message: "Invalid utility item",
      });
    }

    const progress = await getOrCreateProgress(req.user._id);
    if (progress.coins < cost) {
      return res.status(400).json({
        success: false,
        message: `Insufficient coins. ${cost} coins required.`,
      });
    }

    const balanceBefore = progress.coins;
    const balanceAfter = balanceBefore - cost;
    progress.coins = balanceAfter;
    await progress.save();

    await WalletTransaction.create({
      userId: req.user._id,
      type: "DEBIT",
      amount: cost,
      balanceBefore,
      balanceAfter,
      referenceId: item,
      source: "BOOSTER_PURCHASE",
    });

    return res.status(200).json({
      success: true,
      item,
      coinsSpent: cost,
      newBalance: balanceAfter,
    });
  } catch (error) {
    console.error("Spend Coins Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to complete coin purchase",
    });
  }
};

// POST /api/rewards/daily-streak (PDF Section 99)
export const claimDailyStreak = async (req, res) => {
  try {
    const progress = await getOrCreateProgress(req.user._id);
    const startOfToday = getStartOfToday();

    if (
      progress.lastDailyClaimAt &&
      new Date(progress.lastDailyClaimAt) >= startOfToday
    ) {
      return res.status(400).json({
        success: false,
        message: "Today's daily streak reward already claimed",
      });
    }

    const yesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
    const continuedStreak =
      progress.lastDailyClaimAt &&
      new Date(progress.lastDailyClaimAt) >= yesterday;

    const nextStreak = continuedStreak ? progress.bestStreak + 1 : 1;
    // Controlled non-exponential daily rewards (25, 30, 40, capped at 60)
    const streakTable = [25, 30, 40, 45, 50, 55, 60];
    const rewardCoins =
      streakTable[Math.min(nextStreak - 1, streakTable.length - 1)];

    const balanceBefore = progress.coins;
    const balanceAfter = balanceBefore + rewardCoins;
    progress.coins = balanceAfter;
    progress.bestStreak = nextStreak;
    progress.lastDailyClaimAt = new Date();
    await progress.save();

    await WalletTransaction.create({
      userId: req.user._id,
      type: "CREDIT",
      amount: rewardCoins,
      balanceBefore,
      balanceAfter,
      referenceId: `STREAK_DAY_${nextStreak}`,
      source: "DAILY_REWARD",
    });

    return res.status(200).json({
      success: true,
      streakDays: nextStreak,
      coinsEarned: rewardCoins,
      newBalance: balanceAfter,
    });
  } catch (error) {
    console.error("Daily Streak Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to claim daily streak",
    });
  }
};

// GET /api/rewards/balance & /api/rewards/history
export const getWalletAndRewardHistory = async (req, res) => {
  try {
    const progress = await getOrCreateProgress(req.user._id);
    const config = await getOrCreateEconomyConfig();
    const startOfToday = getStartOfToday();

    const [rewardHistory, walletHistory, todayAdCount] = await Promise.all([
      RewardTransaction.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      WalletTransaction.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      RewardTransaction.countDocuments({
        userId: req.user._id,
        source: "REWARDED_AD",
        status: "GRANTED",
        createdAt: { $gte: startOfToday },
      }),
    ]);

    return res.status(200).json({
      success: true,
      balance: progress.coins,
      rewardedAdsWatched: progress.rewardedAdsWatched,
      todayAdCount,
      dailyAdCap: config.maxRewardedAdsPerDay,
      remainingDailyAds: Math.max(
        0,
        config.maxRewardedAdsPerDay - todayAdCount,
      ),
      streakDays: progress.bestStreak,
      dailyClaimedToday: Boolean(
        progress.lastDailyClaimAt &&
        new Date(progress.lastDailyClaimAt) >= startOfToday,
      ),
      rewardHistory,
      walletHistory,
    });
  } catch (error) {
    console.error("Reward History Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load reward history",
    });
  }
};

// GET /api/admin/economy/audit (Admin Economy Dashboard - PDF Sections 74-75)
export const getAdminEconomyAudit = async (req, res) => {
  try {
    const startOfToday = getStartOfToday();
    const [
      totalOpportunities,
      todayOpportunities,
      completedAds,
      todayCompletedAds,
      failedAds,
      revivesCount,
      doubleScoreCount,
      doubleCoinsCount,
      creditTxs,
      todayCreditTxs,
      debitTxs,
      todayDebitTxs,
      totalPlayers,
      config,
    ] = await Promise.all([
      AdOpportunity.countDocuments(),
      AdOpportunity.countDocuments({ createdAt: { $gte: startOfToday } }),
      RewardTransaction.countDocuments({
        source: "REWARDED_AD",
        status: "GRANTED",
      }),
      RewardTransaction.countDocuments({
        source: "REWARDED_AD",
        status: "GRANTED",
        createdAt: { $gte: startOfToday },
      }),
      RewardTransaction.countDocuments({
        source: "REWARDED_AD",
        status: "REJECTED",
      }),
      RewardTransaction.countDocuments({
        rewardType: "REVIVE",
        status: "GRANTED",
      }),
      RewardTransaction.countDocuments({
        rewardType: "DOUBLE_SCORE",
        status: "GRANTED",
      }),
      RewardTransaction.countDocuments({
        rewardType: "DOUBLE_COINS",
        status: "GRANTED",
      }),
      WalletTransaction.aggregate([
        { $match: { type: "CREDIT" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      WalletTransaction.aggregate([
        { $match: { type: "CREDIT", createdAt: { $gte: startOfToday } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      WalletTransaction.aggregate([
        { $match: { type: "DEBIT" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      WalletTransaction.aggregate([
        { $match: { type: "DEBIT", createdAt: { $gte: startOfToday } } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      PlayerProgress.countDocuments(),
      getOrCreateEconomyConfig(),
    ]);

    const coinsGranted = creditTxs[0]?.total || 0;
    const todayCoinsGranted = todayCreditTxs[0]?.total || 0;
    const coinsSpent = debitTxs[0]?.total || 0;
    const todayCoinsSpent = todayDebitTxs[0]?.total || 0;
    const completionRate =
      totalOpportunities > 0
        ? Math.round((completedAds / totalOpportunities) * 100)
        : 0;

    return res.status(200).json({
      success: true,
      metrics: {
        totalAdOpportunities: totalOpportunities,
        todayAdOpportunities: todayOpportunities,
        completedRewardedAds: completedAds,
        todayCompletedRewardedAds: todayCompletedAds,
        failedOrRejectedAds: failedAds,
        rewardedAdCompletionRate: `${completionRate}%`,
        coinsGranted,
        todayCoinsGranted,
        coinsSpent,
        todayCoinsSpent,
        revivesUsed: revivesCount,
        doubleScoreUses: doubleScoreCount,
        doubleCoinsUses: doubleCoinsCount,
        averageAdsPerUser:
          totalPlayers > 0
            ? Number((completedAds / totalPlayers).toFixed(2))
            : 0,
        averageCoinsPerUser:
          totalPlayers > 0 ? Math.round(coinsGranted / totalPlayers) : 0,
      },
      config,
    });
  } catch (error) {
    console.error("Admin Audit Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load economy audit",
    });
  }
};
