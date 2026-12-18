//! when a user signs up or logs in, give their browser a login token (JWT) stored in a secure cookie. After that, the browser sends it with every request automatically, and the server knows who's asking.


import jwt from "jsonwebtoken"; 
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;    // seven days in ms 

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
};

// creates the login token and puts it in a cookie on the response
export const setAuthCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: "7d" });    // creates the login token 
  res.cookie("jwt", token, { ...cookieOptions, maxAge: SEVEN_DAYS_MS });
};



//remove the cookie once the user logs out 
export const clearAuthCookie = (res) => {
  res.clearCookie("jwt", cookieOptions);
};