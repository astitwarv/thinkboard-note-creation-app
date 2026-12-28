import mongoose from "mongoose";        // converts json schema'ed objects for mongo DB to store 
// sits between nodejs objects and mongoDB documents

// 1. schema- acts as a blueprint to the model (analogous to class)
// 2. model- the objects of the schema 


const noteSchema = new mongoose.Schema(
    {   
        // each note belongs to its user. A user can only see its own notes only. 
        user:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        }, 
        title:{
            type: String, 
            required: true
        }, 
        content:{
            type: String, 
            required: true
        }, 
    }, 
    {
        timestamps: true        // createdAt and updatedAt fields which mongoDB adds automatically 
    }); 

const Note = mongoose.model("Note", noteSchema); // creating a model(object) based on this schema
export default Note;    

