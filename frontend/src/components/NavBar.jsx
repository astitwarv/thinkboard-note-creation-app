import { Link } from "react-router";
import { LogOutIcon, PlusIcon } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

const NavBar = () => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();                 // backend clears the cookie, context sets user = null
    toast.success("Logged out");
  };

  return (
    <header className="border-b bg-base-300 border-base-content/10">
      <div className="mx-auto max-w-6xl px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-3xl font-bold text-primary font-mono tracking-tight">
            ThinkBoard
          </Link>

          <div className="flex items-center gap-3">
            {user && (
              <span className="text-sm hidden sm:inline">
                Hi, <span className="font-semibold">{user.name}</span>
              </span>
            )}
            <Link to="/create" className="btn btn-primary">
              <PlusIcon className="size-5" />
              <span>New Note</span>
            </Link>
            <button onClick={handleLogout} className="btn btn-ghost" title="Log out">
              <LogOutIcon className="size-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavBar;