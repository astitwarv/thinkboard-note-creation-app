import Note from "../models/Note.js";

//! The LOGIC of manipulating notes sits here
//! every query is filtered by req.user._id (set by protect), so users only touch their own notes

export async function getAllNotes(req, res) {
    try {
        const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 });   // only MY notes, newest first
        res.status(200).json(notes);
    } catch (error) {
        console.error("Error in getAllNotes controller", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function fetchNote(req, res) {
    try {
        const note = await Note.findOne({ _id: req.params.id, user: req.user._id });   // this note AND it's mine
        if (!note) {
            return res.status(404).json({ message: "Note not found" });
        }
        res.status(200).json(note);
    } catch (error) {
        console.error("Error in fetchNote controller", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function createNotes(req, res) {
    try {
        const { title, content } = req.body;
        const newNote = new Note({ title, content, user: req.user._id });   // owner = logged-in user
        await newNote.save();
        res.status(201).json(newNote);
    } catch (error) {
        console.error("Error in createNotes controller", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function updateNotes(req, res) {
    try {
        const { title, content } = req.body;
        const updatedNote = await Note.findOneAndUpdate(
            { _id: req.params.id, user: req.user._id },   // only if it's mine
            { title, content },
            { new: true, runValidators: true }            // return the updated note; apply schema rules
        );
        if (!updatedNote) {
            return res.status(404).json({ message: "Note not found" });
        }
        res.status(200).json(updatedNote);
    } catch (error) {
        console.error("Error in updateNotes controller", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export async function deleteNotes(req, res) {
    try {
        const deletedNote = await Note.findOneAndDelete({ _id: req.params.id, user: req.user._id });   // only if it's mine
        if (!deletedNote) {
            return res.status(404).json({ message: "Note not found" });
        }
        res.status(200).json({ message: "Note deleted successfully" });
    } catch (error) {
        console.error("Error in deleteNotes controller", error);
        res.status(500).json({ message: "Internal server error" });
    }
}