import { Navigate, useLocation } from "react-router";
import { LoaderIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { user, checking } = useAuth();
  const location = useLocation();

  // 1. still asking the server who is logged in → show a spinner
  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoaderIcon className="animate-spin size-10 text-primary" />
      </div>
    );
  }

  // 2. nobody logged in → go to the login page, remembering where they wanted to go
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  // 3. logged in → show the page
  return children;
};

export default ProtectedRoute;