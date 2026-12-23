import { rateLimit } from "express-rate-limit";
import { fail } from "./response.js";

export const checkUrlLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  limit: 10, // 10 requests per IP per window
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: fail(
    "RATE_LIMITED",
    "Too many requests. Please try again in a minute",
  ),
});
