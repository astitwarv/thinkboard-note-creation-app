import mongoose from "mongoose"; 

export const connectDB = async ()=>{
    try{
        // await mongoose.connect("", {dbName: "thinkboard"}); 
        await mongoose.connect(process.env.MONGO_URI);      // reading the value from .env file 
        console.log("DB NAME:",mongoose.connection.name);
        console.log("Mongo DB Connected successfully"); 
        console.log("URI loaded:", !!process.env.MONGO_URI);   // true / false
    }catch (error){
        console.log("cant connect to db", error);
        process.exit(1); 
    }
}