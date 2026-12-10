import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  startGameSession,
  saveSessionCheckpoint,
  completeGameSession,
} from "../controllers/gameController.js";
import {
  createAdOpportunity,
  verifyAndGrantAdReward,
} from "../controllers/economyController.js";

const router = express.Router();

const withPlacement = (placement) => (req, _res, next) => {
  req.forcedPlacement = placement;
  next();
};

router.post("/start", protect, startGameSession);
router.post("/:sessionId/checkpoint", protect, saveSessionCheckpoint);
router.post("/:sessionId/complete", protect, completeGameSession);

// Session-specific Rewarded Ad Endpoints (PDF Sections 61-64)
router.post(
  "/:sessionId/revive/request",
  protect,
  withPlacement("REVIVE"),
  createAdOpportunity,
);
router.post("/:sessionId/revive/verify", protect, verifyAndGrantAdReward);

router.post(
  "/:sessionId/double-score/request",
  protect,
  withPlacement("DOUBLE_SCORE"),
  createAdOpportunity,
);
router.post("/:sessionId/double-score/verify", protect, verifyAndGrantAdReward);

router.post(
  "/:sessionId/double-coins/request",
  protect,
  withPlacement("DOUBLE_COINS"),
  createAdOpportunity,
);
router.post("/:sessionId/double-coins/verify", protect, verifyAndGrantAdReward);

router.post(
  "/:sessionId/extra-moves/request",
  protect,
  withPlacement("EXTRA_MOVES"),
  createAdOpportunity,
);
router.post("/:sessionId/extra-moves/verify", protect, verifyAndGrantAdReward);

export default router;
