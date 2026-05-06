import express from "express";
import {authenticateToken} from "../middlewares/authenticateToken.js";
import User from "../models/User.js";
import {loginLimiter} from "../middlewares/rateLimiter.js";
import {registerValidation} from "../middlewares/validators/authValidator.js";
import {validationResult} from "express-validator";
import mongoSanitize from "mongo-sanitize";

const router = express.Router();

router.post("/login", loginLimiter, async (req, res) => {
  const result = await login(req.body.email, req.body.password);
  res.json(result);
});

router.post("/register", registerValidation, async (req, res) => {
  // check validation errors
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }

  const sanitizedData = {
    name: mongoSanitize(req.body.name),
    email: mongoSanitize(req.body.email),
    password: req.body.password, // will be hashed
  };
});

router.get("/profile", authenticateToken, async (req, res) => {
  const user = await User.findById(req.user.userId);
  res.json({user});
});

export default router;
