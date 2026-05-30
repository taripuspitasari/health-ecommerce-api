import express from "express";
import {
  createPayment,
  handleMidtransNotification,
} from "../controllers/paymentController.js";
import {authenticateToken} from "../middlewares/authenticateToken.js";
const router = express.Router();

router.post("/create", authenticateToken, createPayment);
router.post("/webhook", handleMidtransNotification);

export default router;
