import express from "express";
import { signup, login, logout, me, forgotPassword, resetPassword} from "../Controller/authController.js";
import {protect} from "../middleware/protect.js"; 

const router = express.Router();
router.post("/reset-password", resetPassword); 
router.post("/forgot-password", forgotPassword);
router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;