import { clearAuthCookie, setAuthCookie } from "../lib/token.js";
import User from "../models/User.js"; 
import crypto from "crypto";
import bcrypt from "bcryptjs";
import { sendEmail } from "../lib/email.js";
import { resolveObjectURL } from "buffer";



const publicUser = (user) =>({
  _id: user._id, 
  name: user.name, 
  email: user.email
}); 


// logic for signing up the user
export async function signup(req,res){
  try{
    const {name, password} = req.body; 
    const email = req.body.email?.trim().toLowerCase(); 

    if(!name?.trim() || !email || !password){
      return res.status(400).json({message: "all fields are required"}); 
    }
    if(password.length < 8){
      return res.status(400).json({message: "Password must be at least 8 characters"}); 
    }

    const existing = await User.findOne({email});     // checking if the email exists or not
    if (existing){
      return res.status(409).json({message: "Email is already registered"}); 
    }

    const user = await User.create({name, email, password});      // creates the new user with name,email and password 
    setAuthCookie(res, user._id); 
    res.status(201).json(publicUser(user)); 

  }catch(error){
    if(error.code === 11000) {
      return res.status(409).json({message: "Email is already registered"}); 
    }
    console.error("Error in signup controller", error); 
    res.status(500).json({message: "Internal Server Error"}); 
  }
}



// logic for loginin the user 
export async function login(req, res){
  try{
    const {password} = req.body;      // destructuring: takes value from password field in the body and saves in a var 
    const email = req.body.email?.trim().toLowerCase(); 

    if (!email || !password){
      return res.status(400).json({message: "Email and password are required"}); 
    }

    const user = await User.findOne({email}).select("+password"); 
    if(!user || !(await user.comparePassword(password))){
      return res.status(401).json({message: "Invalid email or password"}); 
    }

    // creates a login token and puts it in a cookie response 
    setAuthCookie(res, user._id); 
    res.status(200).json(publicUser(user)); 
  }catch(error){
    console.error("Error in login controller", error); 
    res.status(500).json({message: "Internal server error"}); 
  }
}

export function logout(req, res){
  // clears the login token cookie once the user logs out 
  clearAuthCookie(res); 
  res.status(200).json({message: "Logged out successfully"}); 
}

// req.user gets the authorized user from the protect.js and me() passes the authorized user only 
export function me(req, res) {
  res.status(200).json(publicUser(req.user));
}


const OTP_TTL_MINUTES = 10;
export async function forgotPassword(req, res){
  const genericReply = {message:"if the email is registered, the code is sent" }; 

  try{
    const email = req.body.email?.trim().toLowerCase(); 
    if(!email){
      return res.status(400).json({message: "Email is required"}); 
    }

    const user = await User.findOne({email}); 
    if(!user){
      return res.status(200).json(genericReply);
    }


    const otp = crypto.randomInt(100000, 1000000 ).toString();
    user.resetOtpHash = await bcrypt.hash(otp, 10);     // securing the otp by hashing
    user.resetOtpExpires =new Date (Date.now() + OTP_TTL_MINUTES * 60 *1000 ); 
    user.resetOtpAttempts = 0; 

    await user.save(); 

    try{
      await sendEmail({
        to: user.email,
        subject: "Your ThinkBoard password reset code",
        html: `<p>Your password reset code is:</p>
               <h2 style="letter-spacing:4px">${otp}</h2>
               <p>It expires in ${OTP_TTL_MINUTES} minutes. If you didn't ask for this, you can ignore this email.</p>`,
        text: `Your ThinkBoard password reset code is ${otp}. It expires in ${OTP_TTL_MINUTES} minutes. If you didn't ask for this, ignore this email.`,
      }); 
    }catch(emailerror){
      user.resetOtpHash = undefined;       // the code never reached the user, so cancel it
      user.resetOtpExpires = undefined;
      await user.save();
      console.error("Error sending reset email", emailerror);
      return res.status(500).json({ message: "Could not send the reset email. Please try again." });
    }

    res.status(200).json(genericReply); 
  }catch(error){
    console.error("Error in forgotPassword controller", error);
    res.status(500).json({ message: "Internal server error" });
  }
}


const MAX_OTP_ATTEMPTS = 5; 

export async function resetPassword(req, res){
  try{
    const email = req.body.email?.trim().toLowerCase(); 
    const otp = req.body.otp?.toString().trim(); 

    const { newPassword } = req.body;

    if(!email || !otp || !newPassword){
      return res.status(400).json({message: "Email, code and new password are required"}); 
    }
    if(newPassword.length <8){
      return res.status(400).json({message: "Password must be at least 8 characters long"}); 
    }

    const user = await User.findOne({ email }).select("+resetOtpHash +resetOtpExpires +resetOtpAttempts");  // defines and adds these new fields in the mongodb 

    const invalidReply = {message: "Code is invalid or might have expired."}; 

    if (!user || !user.resetOtpHash || user.resetOtpExpires < Date.now()){
      return res.status(400).json(invalidReply);
    }

    if(user.resetOtpAttempts >= MAX_OTP_ATTEMPTS){
      return res.status(429).json({message: "Too many wrong attempts. Please request a new code"}); 
    }

    const isMatch = await bcrypt.compare(otp, user.resetOtpHash);     // compares the typed OTP and hashed OTP 

    if(!isMatch){
      user.resetOtpAttempts += 1;
      await user.save();      // sends the changes to the DB 
      return res.status(400).json(invalidReply);
    }


    user.password = newPassword;    // the pre-save hook hashes it
    user.resetOtpHash = undefined;  // single use: destroy the code
    user.resetOtpExpires = undefined;
    user.resetOtpAttempts = 0;
    await user.save();

    clearAuthCookie(res);           // log out this browser; they log in with the new password
    res.status(200).json({ message: "Password updated. Please log in with your new password." });

  }catch(error){
    console.error("Error in resetPassword controller", error);
    res.status(500).json({ message: "Internal server error" });
  }
}