import express from "express";
import {authenticateToken} from "../middlewares/authenticateToken";
import User from "../models/User";
const router = express.Router();

router.post("/login", async (req, res) => {
  const result = await login(req.body.email, req.body.password);
  res.json(result);
});

router.get("/profile", authenticateToken, async (req, res) => {
  const user = await User.findById(req.user.userId);
  res.json({user});
});
