import { createContext, useContext, useEffect, useState} from "react"; 
import api from "../lib/axios"; 

const AuthContext = createContext(null);    // creating the empty shared box 

export const AuthProvider = ({children}) =>{      // chidren <- contains the whole app from main.jsx 
  const [user, setUser] = useState(null); 
  const [checking, setChecking] = useState(true);     // setting true by default
  
  useEffect(()=>{
    const checkLogin = async () => {
      try {
        const res = await api.get("/auth/me"); 
        setUser(res.data); 
      }catch{
        setUser(null); 
      }finally{
        setChecking(false); 
      }
    }; 
    checkLogin(); 
  }, []);
  
  const logout = async ()=> {
    try{
      await api.post("/auth/logout"); 
    }finally{
      setUser(null); 
    }
  }; 

  return (
    <AuthContext.Provider value = {{user, setUser, checking, logout}}>
      {children}
    </AuthContext.Provider>
  )
}


export const useAuth = () => useContext(AuthContext); 

