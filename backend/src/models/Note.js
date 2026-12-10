import mongoose from "mongoose";

// 1. schema- acts as a blueprint to the model (analogous to class)
// 2. model- the objects of the schema 


const noteSchema = new mongoose.Schema(
    {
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

