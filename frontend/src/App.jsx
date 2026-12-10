import React from 'react'; 
import HomePage from './pages/HomePage'; 
import CreatePage from './pages/CreatePage';
import NoteDetailPage from './pages/NoteDetailPage';
import {Route, Routes} from 'react-router'; 
import toast from 'react-hot-toast';

const App = () => {
  return (
  <div data-theme = "forest">
    <div >
      {/* <button onClick = {()=> toast.success("The button was pressed")} className="btn btn-primary">Click Here </button> */}
      
      <Routes>
        <Route path = "/" element={<HomePage/>} />
        <Route path = "/create" element={<CreatePage/>} />
        <Route path = "/note/:id" element={<NoteDetailPage/>} />
      </Routes>
    </div>
  </div>
  )
}

export default App; 