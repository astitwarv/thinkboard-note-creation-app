import NavBar from "../components/NavBar"; 
import NoteCard from "../components/NoteCard";
import {useState} from "react"; 
import RateLimitedUI from "../components/RateLimitedUI"; 
import { useEffect } from "react";
import axios from "axios"; 
import toast from "react-hot-toast"; 
import api from "../lib/axios.js"
import NotesNotFound from "../components/NotesNotFound.jsx";

const HomePage = () => {
  const [isRateLimited, setIsRateLimited] = useState(false); 
  const [notes, setNotes] = useState([]); 
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    const fetchNotes = async ()=>{
      try{
        const res = await api.get("/notes");     // api --> baseURL ; defined in "../lib/axios.js"
        console.log(res.data);  
        setNotes(res.data); 
        setIsRateLimited(false); 
      }catch(error){
        console.error("Error in fetching the Notes", error); 
        console.log(error); 
        if(error.response?.status === 429){
          setIsRateLimited(true); 
        }else{
          toast.error("Failed to load Notes"); 
        }
      }finally{
        setLoading(false); 
      }
    }
    fetchNotes();       // self calling fetch notes at every request 
  }, [])



    
  return (
    <div className ="min-h-screen">
      <NavBar/>
      {isRateLimited && <RateLimitedUI/>}
      <div className="max-w-7xl mx-auto p-4 mt-6">
        {loading && <div className="text-center text-primary py-10"> Loading Notes</div>}
        {notes.length === 0 && !isRateLimited && <NotesNotFound/>}
        {notes.length > 0 && !isRateLimited &&(
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map(note=> (
              <NoteCard key={note._id} note={note} setNotes={setNotes} />
            ))}
          </div>
        )} 
      </div>
    </div>
  )
}




export default HomePage; 