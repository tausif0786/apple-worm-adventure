import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  getEconomyConfig,
  createAdOpportunity,
  verifyAndGrantAdReward,
  spendCoinsForUtility,
  claimDailyStreak,
  getWalletAndRewardHistory,
} from "../controllers/economyController.js";

const router = express.Router();

router.get("/config", getEconomyConfig);
router.post("/ad/opportunity", protect, createAdOpportunity);
router.post("/ad/request", protect, createAdOpportunity);
router.post("/ad/verify", protect, verifyAndGrantAdReward);
router.post("/ad/claim", protect, verifyAndGrantAdReward);
router.post("/spend", protect, spendCoinsForUtility);
router.post("/daily-streak", protect, claimDailyStreak);
router.get("/balance", protect, getWalletAndRewardHistory);
router.get("/history", protect, getWalletAndRewardHistory);

export default router;
