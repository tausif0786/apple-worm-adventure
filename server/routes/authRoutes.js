
import express from "express";

import validate from "../middleware/validateMiddleware.js";
import protect from "../middleware/authMiddleware.js";

import {
  registerSchema,
  loginSchema
} from "../validators/authValidator.js";

import {
  registerUser,
  loginUser,
  getCurrentUser,
  logoutUser
} from "../controllers/authController.js";

const router = express.Router();

// Register new user
router.post(
  "/register",
  validate(registerSchema),
  registerUser
);

// Login existing user
router.post(
  "/login",
  validate(loginSchema),
  loginUser
);

// Get logged-in user profile
router.get(
  "/me",
  protect,
  getCurrentUser
);

// Logout user
router.post(
  "/logout",
  protect,
  logoutUser
);

export default router;
