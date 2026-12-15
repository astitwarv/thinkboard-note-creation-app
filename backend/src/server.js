import dotenv from "dotenv";
import express from "express";
import noteRoutes from "./routes/notesRoutes.js"; 
import { connectDB } from "./config/db.js";
import rateLimiter from "./middleware/rateLimiter.js";
dotenv.config(); 
import cors from "cors"; 
import path from "path"; 

// console.log(process.env.MONGO_URI);  // displays the mongo db key 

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
    app.use(cors({ origin: "http://localhost:5173" }));
}
app.use(express.json());    //reads the JSON body of each incoming request and turns it into a JavaScript object at req.body
const __dirname = path.resolve(); 
app.set("trust proxy", 1);          


//custom middle ware
// app.use((req, res, next)=>{
//     console.log("We got a new request");
//     next();
// })

//routing
app.use("/api/notes", noteRoutes, rateLimiter); 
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

