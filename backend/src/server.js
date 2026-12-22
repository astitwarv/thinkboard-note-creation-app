import dotenv from "dotenv";
import express from "express";
import noteRoutes from "./routes/notesRoutes.js"; 
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";
import authRoutes from "./routes/authRoutes.js";
dotenv.config(); 
import cors from "cors";
import cookieParser from "cookie-parser"; 
import path from "path"; 

// console.log(process.env.MONGO_URI);  // displays the mongo db key 
//Check for if cryptjs, cookie-parser and jsonwebtoken are loaded as dependency or not: 
//console.log("JWT secret loaded:", !!process.env.JWT_SECRET, "| Brevo key loaded:", !!process.env.BREVO_API_KEY);
const app = express(); 
const PORT = process.env.PORT || 5001; 

// Registering URL paths 

// middleware

//! Order of middle wares: 
// 1. Cors
// 2. express.json- reads the JSON body of each incoming request and turns it into a JavaScript object at req.body
// 3. ratelimiter
// app.use (cors({             // cors allows react frontend and nodeJs/expressjs backend to communicate when they are running on different ports or domains     
//     origin: "http://localhost:5173", 
// })); 

// FOR PRODUCTION: 
if (process.env.NODE_ENV !== "production") {
    app.use(cors({ origin: "http://localhost:5173", credentials: true }));
}
app.use(express.json());    //reads the JSON body of each incoming request and turns it into a JavaScript object at req.body
app.use(cookieParser());        // converts raw cookie header into an object 
const __dirname = path.resolve(); 
app.set("trust proxy", 1);          


//custom middle ware
// app.use((req, res, next)=>{
//     console.log("We got a new request");
//     next();
// })

//routing
app.use("/api/auth", authRoutes);
app.use("/api/notes", rateLimiter, noteRoutes);
if (process.env.NODE_ENV === "production") {
    app.use(express.static(path.join(__dirname, "../frontend/dist")));

    app.get("*", (req, res) => {
        res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
    });
}
connectDB().then(()=>{
    app.listen(PORT, ()=>{
        console.log("Server started on PORT: ", PORT); 
    });
}); 

