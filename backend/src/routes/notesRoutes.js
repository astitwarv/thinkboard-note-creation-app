import express from "express"; 
import { createNotes, getAllNotes, updateNotes, deleteNotes, fetchNote} from "../Controller/notesController.js";      // necessary function imported automatically 
import {protect} from "../middleware/protect.js"



const router = express.Router(); 

router.use(protect);   // every route below needs a logged-in user
// calls the protect fn that authorizes the user


router.get("/", getAllNotes); 
router.get("/:id", fetchNote); 
router.post("/", createNotes);
router.put("/:id", updateNotes);
router.delete("/:id", deleteNotes);


export default router; 

