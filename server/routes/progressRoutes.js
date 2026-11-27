import express from "express";

import protect from "../middleware/authMiddleware.js";

import { getMyProgress } from "../controllers/progressController.js";

const router = express.Router();

// Get logged-in player's progress
router.get("/me", protect, getMyProgress);

export default router;
