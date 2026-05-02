import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return toast.error("Please enter your email address");

    setIsLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const res = await axios.post(`${API_URL}/api/auth/forgot-password`, { email });
      if (res.data.success) {
        setIsSent(true);
        toast.success(res.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong. Try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Reset Password
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Enter your email address and we'll send you a link to reset your password.
        </p>
      </div>

      {isSent ? (
        <div className="bg-emerald-50 text-emerald-800 p-4 rounded-lg border border-emerald-200 text-center">
          <p className="font-medium">Reset link sent successfully!</p>
          <p className="text-sm mt-2">Check your email (or terminal console) for the reset link.</p>
          <Link to="/auth/login" className="inline-block mt-4 text-sm font-bold text-emerald-700 hover:underline">
            Back to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 border border-slate-200 rounded-md focus:border-primary focus:ring-1 focus:ring-primary outline-none"
              placeholder="name@example.com"
              required
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-black text-white font-medium py-3 rounded-md hover:bg-slate-800 transition-colors disabled:opacity-50"
          >
            {isLoading ? "Sending..." : "Send Reset Link"}
          </button>
          <div className="text-center">
            <Link to="/auth/login" className="text-sm font-medium text-slate-500 hover:text-primary">
              Wait, I remember my password
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}
