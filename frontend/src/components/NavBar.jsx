import {Link} from "react-router"
import {PlusIcon} from "lucide-react"
const NavBar = ()=>{
  return <header className ="border-b bg-base-300 border-base-content/10">
    <div className="mx-auto max-w-6xl px-4 py-4">
      <div className="flex items-center justify-between">
      <h1 className="text-3xl font-bold text-primary font-mono tracking-tight ">ThinkBoard</h1>
        <div className= "flex items-center gap-4">
          <Link to ={"/create"} className ="btn btn-primary">
            <PlusIcon className ="size-5"/>
              <span>New Note</span>
          </Link> 
        </div>
      </div>
    </div>
  </header>
}

export default NavBar; 