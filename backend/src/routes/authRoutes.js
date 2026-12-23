import express from "express";
import { signup, login, logout, me, forgotPassword, resetPassword } from "../Controller/authController.js";
import { protect } from "../middleware/protect.js";
import { authLimiter } from "../middleware/rateLimiter.js";

const router = express.Router();

router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);
router.post("/forgot-password", authLimiter, forgotPassword);
router.post("/reset-password", authLimiter, resetPassword);
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;