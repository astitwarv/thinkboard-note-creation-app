import jwt from "jsonwebtoken";
import User from "../models/User.js";

// verifies the correct and authorized user and sends as req.user 
export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.jwt;   // getting the jwt from cookie 
    if (!token) {
      return res.status(401).json({ message: "Not logged in" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);   // { id, iat, exp }

    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = user;   // later handlers know who is asking
    next();

  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired, please log in again" });
    }
    console.error("Error in protect middleware", error);
    res.status(500).json({ message: "Internal server error" });
  }
};