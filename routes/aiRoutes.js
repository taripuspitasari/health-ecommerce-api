import express from "express";
import {askAI} from "../controllers/aiController.js";
import {authenticateToken} from "../middlewares/authenticateToken.js";
import rateLimit from "express-rate-limit";
const router = express.Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    success: false,
    message: "AI quota exceeded. Please wait.",
  },
  standardHeaders: true,
  legacyHeaders: true,
});

router.post("/ask", authenticateToken, aiLimiter, askAI);

export default router;
