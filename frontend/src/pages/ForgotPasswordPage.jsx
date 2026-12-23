import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import toast from "react-hot-toast";
import api from "../lib/axios";
import { useAuth } from "../context/AuthContext";

const ForgotPasswordPage = () => {
  const { user, checking } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState("email");   // "email" → "reset"
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (checking) return null;
  if (user) return <Navigate to="/" replace />;

  const showError = (error, fallback) => {
    toast.error(error.response?.data?.message || fallback, { id: "forgot-error" });
  };

  // STEP A: ask the backend to email a code
  const sendCode = async (e) => {
    e?.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      toast.success(res.data.message);
      setStep("reset");
    } catch (error) {
      showError(error, "Could not send the code");
    } finally {
      setLoading(false);
    }
  };

  // STEP B: send the code + new password
  const resetPassword = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      toast.error("The code is 6 digits");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/auth/reset-password", { email, otp, newPassword });
      toast.success(res.data.message);
      navigate("/login", { replace: true });
    } catch (error) {
      showError(error, "Could not reset the password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 px-4">
      <div className="card bg-base-100 w-full max-w-md shadow-lg">
        <div className="card-body">
          <h1 className="text-3xl font-bold text-primary font-mono text-center">ThinkBoard</h1>
          <h2 className="card-title justify-center mb-2">Reset your password</h2>

          {step === "email" ? (
            <form onSubmit={sendCode} className="flex flex-col gap-4">
              <p className="text-sm text-base-content/70">
                Enter your account email. We'll send you a 6-digit code.
              </p>
              <div className="flex flex-col gap-2">
                <label className="label">Email</label>
                <input type="email" autoComplete="email" placeholder="you@example.com"
                  className="input w-full" value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? "Sending..." : "Send code"}
              </button>
            </form>
          ) : (
            <form onSubmit={resetPassword} className="flex flex-col gap-4">
              <p className="text-sm text-base-content/70">
                If <span className="font-semibold">{email}</span> has an account, a code is on its way.
                It expires in 10 minutes. Check your spam folder too.
              </p>
              <div className="flex flex-col gap-2">
                <label className="label">6-digit code</label>
                <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6}
                  placeholder="123456" className="input w-full tracking-widest"
                  value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} />
              </div>
              <div className="flex flex-col gap-2">
                <label className="label">New password</label>
                <input type="password" autoComplete="new-password" placeholder="At least 8 characters"
                  className="input w-full" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                {loading ? "Saving..." : "Reset password"}
              </button>
              <div className="flex justify-between text-sm">
                <button type="button" className="link" onClick={() => setStep("email")}>Use a different email</button>
                <button type="button" className="link link-primary" onClick={sendCode} disabled={loading}>Resend code</button>
              </div>
            </form>
          )}

          <p className="text-center text-sm mt-2">
            Remembered it? <Link to="/login" className="link link-primary">Back to log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;