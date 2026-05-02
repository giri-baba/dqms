import express from "express";
import {
  addRelationship,
  getMyRelationships,
  verifyRelationshipOtp
} from "../controllers/relationshipController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, getMyRelationships);
router.post("/", protect, addRelationship);
router.post("/verify", protect, verifyRelationshipOtp);

export default router;
