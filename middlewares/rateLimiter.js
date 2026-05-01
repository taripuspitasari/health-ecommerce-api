import rateLimit from "express-rate-limit";

// general api rate limiter
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max 100 req per window
  message: {
    success: false,
    message: "Too many requests, please try again later",
  },
});

// strict limiter untuk login (prevent brute force)
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // max 5 login attempts
  message: {
    success: false,
    message: "Too many login attempts, please try again in 15 minutes",
  },
});
