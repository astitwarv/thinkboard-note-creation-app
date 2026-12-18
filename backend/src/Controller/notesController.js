import Note from "../models/Note.js"

//! The LOGIC of manipulating notes sits here
export async function getAllNotes  (req, res) {
    try{
        const notes = await Note.find().sort({createdAt: -1});        // fetches all the notes of Note object with the newest first 
        res.status(200).json(notes);        //status code + array of body 
    }catch(error){
        console.error("Error in getAll notes controller ", error);  
        res.status(500).json({message: "Internal server error"}); 
    }
}

export async function fetchNote (req, res) {
    try{
        const note = await Note.findById(req.params.id);        // fetches the note by id 
        if(!note){
            return res.status(404).json({message: "Note not found"});
        }
        res.status(200).json(note);        //status code + array of note body
    }catch(error){
        console.error("Error in fetchNote notes controller ", error);  
        res.status(500).json({message: "Internal server error"}); 
    }
}


export async function createNotes  (req, res){
    try{
        const {title, content} = req.body; 
        const newNote = new Note({title, content});         // new model (object) of the noteSchema
        await newNote.save(); 
        res.status(201).json({messages: "Note created successfully"}); 
    }catch(error ){
        console.error("Error in creating node controller: ", error); 
        res.status(500).json({message: "Internal server error"}); 
    }
}

export async function updateNotes(req, res){
    try{
        const {title, content} = req.body; 
        const updatedNote = await Note.findByIdAndUpdate(
            req.params.id,      // gets the ID from the URL 
            {title, content}, 
            {new: true}             // checks for updated =? old 
        );        // gets the ID from the URL ->look at the routing URL in notesURL.js
        // takes two parameters (id, updated content) 
        if(!updatedNote){
            return res.status(404).json({message: "Note not found "}); 
        }
        res.status(200).json({message:"Note updated successfully"}); 
    }catch(error){
        console.error("Error in update node controller: ", error); 
        res.status(500).json({message: "Internal server error"}); 
    }
}

export async function deleteNotes(req, res){
    try{
        const deletedNote = await Note.findByIdAndDelete(
            req.params.id);        // gets the ID from the URL ->look at the routing URL in notesURL.js
        if(!deletedNote){
            return res.status(404).json({message: "Note not found "}); 
        }
        res.status(200).json({message:"Note deleted successfully"}); 
    }catch(error){
        console.error("Error in deletednote controller: ", error); 
        res.status(500).json({message: "Internal server error"}); 
    } 
}