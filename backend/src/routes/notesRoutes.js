import express from "express"; 
import { createNotes, getAllNotes, updateNotes, deleteNotes, fetchNote} from "../Controller/notesController.js";      // necessary function imported automatically 



const router = express.Router(); 
router.get("/", getAllNotes); 
router.get("/:id", fetchNote); 
router.post("/", createNotes);
router.put("/:id", updateNotes);
router.delete("/:id", deleteNotes);



export default router; 

