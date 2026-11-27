
import express from "express";

import protect from "../middleware/authMiddleware.js";

import {
  getAllLevels
} from "../controllers/levelController.js";

const router = express.Router();

// Get all levels for logged-in player
router.get("/", protect, getAllLevels);

export default router;
