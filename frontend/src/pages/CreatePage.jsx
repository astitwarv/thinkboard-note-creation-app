import { Link, useNavigate } from "react-router";
import { ArrowLeftIcon, CloudCog } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import axios from "axios"; 
import api from "../lib/axios.js";

const CreatePage = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false); // false by default initially
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();     // stop the reload, so your code takes over...like ...validate, axios.post, toast, navigate


    //! empty title and content check 
    if(!title.trim() || !content.trim()){    // ignores trail spaces 
      toast.error("All fields are required", {
        id: "network-error"       // added ID to avoid stacking up error in the UI 
      }); 
      return; 
    }


    setLoading(true);
    try{
      await api.post("/notes", {
        title, 
        content
      })
      toast.success("Note created successfully.");
      navigate("/");    //navigate to the home page once submitte; A react-router feature 
    }catch(error){
      console.log("Error creating notes")
      toast.error("Failed to create note. Please try again ")

      // adding rate limit when the error occurs 
      if(error.response?.status === 429){
        toast.error("Slow down! You are creating notes too fast.",{id:"error-prevent"}, {
          duration: 4000, 
          icon: "💀", 
        });
      }else{
        toast.error("Failed to create note")
      }
    }finally{
      setLoading(false); 
    }
  };

  return (
    <div className="min-h-screen bg-base-200"> 
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Link to={"/"} className="btn btn-ghost mb-6">
            <ArrowLeftIcon className="size-5" />
            Back to Notes
          </Link>

          <div className="card bg-base-100"> 
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">Create New Note</h2>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4"> 

                <div className="flex flex-col gap-2"> 
                  <label className="label">Title</label> 
                  <input
                    type="text"
                    placeholder="Note Title"
                    className="input w-full" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-2"> 
                  <label className="label">Content</label> 
                  <textarea
                    placeholder="Write your note here..."
                    className="textarea w-full h-32" 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                </div>

                <div className="card-actions justify-end">
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? "Creating..." : "Create Note"}
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePage;