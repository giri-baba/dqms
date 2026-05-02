import express from "express";
import {
  createAdminOrManager,
  googleCallback,
  googleLogin,
  login,
  signup
} from "../controllers/authController.js";
import { allowRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/admin-or-manager", protect, allowRoles("Admin"), createAdminOrManager);
router.get("/google", googleLogin);
router.get("/google/callback", googleCallback);

export default router;
