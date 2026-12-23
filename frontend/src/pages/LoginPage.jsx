import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { user, setUser, checking } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";   // page they wanted before being sent here

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (checking) return null;                         // wait for the /me check
  if (user) return <Navigate to={from} replace />;   // already logged in → don't show the form

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/login", { email, password });
      setUser(res.data);                             // update the shared login state
      toast.success(`Welcome back, ${res.data.name}`);
      navigate(from, { replace: true });
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error("Too many attempts. Please wait 15 minutes.", { id: "login-error" });
      } else {
        toast.error(error.response?.data?.message || "Login failed", { id: "login-error" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="card bg-base-100 w-full max-w-md shadow-lg">
        <div className="card-body">
          <h1 className="text-3xl font-bold text-primary font-mono text-center">ThinkBoard</h1>
          <h2 className="card-title justify-center mb-2">Log in to your notes</h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="label">Email</label>
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="input w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="label">Password</label>
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Your password"
                className="input w-full"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="text-right">
              <Link to="/forgot-password" className="link link-primary text-sm">Forgot password?</Link>
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="text-center text-sm mt-2">
            No account? <Link to="/signup" className="link link-primary">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;