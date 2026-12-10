import express from "express";
import protect from "../middleware/authMiddleware.js";
import {
  getAdminEconomyAudit,
  updateEconomyConfig,
} from "../controllers/economyController.js";

const router = express.Router();

router.get("/economy/audit", protect, getAdminEconomyAudit);
router.put("/economy/config", protect, updateEconomyConfig);

export default router;
