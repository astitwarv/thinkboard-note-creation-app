import { clearAuthCookie, setAuthCookie } from "../lib/token.js";
import User from "../models/User.js"; 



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
      return res.status(400).json({message: "The length of the password must be above 8 characters"}); 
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
    const {password} = req.body; 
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