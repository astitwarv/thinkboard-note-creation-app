import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";

const SignupPage = () => {
  const { user, setUser, checking } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);

  if (checking) return null;
  if (user) return <Navigate to="/" replace />;

  // one handler for every input: uses the input's name attribute
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirm } = form;

    if (!name.trim() || !email.trim() || !password) {
      toast.error("All fields are required");
      return;
    }
    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const res = await api.post("/auth/signup", { name, email, password });
      setUser(res.data);   // signup also logs in (cookie set by the backend)
      toast.success(`Welcome to ThinkBoard, ${res.data.name}`);
      navigate("/", { replace: true });
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error("Too many attempts. Please wait 15 minutes.", { id: "signup-error" });
      } else {
        toast.error(error.response?.data?.message || "Sign up failed", { id: "signup-error" });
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
          <h2 className="card-title justify-center mb-2">Create your account</h2>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="label">Name</label>
              <input name="name" type="text" autoComplete="name" placeholder="Your name"
                className="input w-full" value={form.name} onChange={handleChange} />
            </div>

            <div className="flex flex-col gap-2">
              <label className="label">Email</label>
              <input name="email" type="email" autoComplete="email" placeholder="you@example.com"
                className="input w-full" value={form.email} onChange={handleChange} />
            </div>

            <div className="flex flex-col gap-2">
              <label className="label">Password</label>
              <input name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters"
                className="input w-full" value={form.password} onChange={handleChange} />
            </div>

            <div className="flex flex-col gap-2">
              <label className="label">Confirm password</label>
              <input name="confirm" type="password" autoComplete="new-password" placeholder="Confirm your password"
                className="input w-full" value={form.confirm} onChange={handleChange} />
            </div>

            <button type="submit" className="btn btn-primary w-full" disabled={loading}>
              {loading ? "Creating account..." : "Sign up"}
            </button>
          </form>

          <p className="text-center text-sm mt-2">
            Already have an account? <Link to="/login" className="link link-primary">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;