import { useState } from "react";
import { User, Lock, ShieldCheck, Eye, EyeOff } from "lucide-react";

export default function SecretaryLogin({ onSuccess, onBack }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
     // If VITE_API_URL is undefined, it defaults back to localhost
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("brgy532_token", data.token);
        localStorage.setItem("brgy532_role", data.role);
        onSuccess(); 
      } else {
        setError(data.message || "Invalid credentials.");
      }
    } catch (err) {
      setError("Cannot connect to server. Ensure backend is running.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 sm:p-10 shadow-sm border border-slate-200">
        
        {/* Modern Header Icon */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#0B2C6B] text-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
            <ShieldCheck className="w-8 h-8 stroke-[2.5]" />
          </div>
          <h2 className="text-2xl font-black text-[#0B2C6B] tracking-tight m-0">
            Barangay Official Login
          </h2>
          <p className="text-sm text-slate-500 mt-2 font-medium">
            Enter your official credentials to access the Barangay 532 control panel.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          {/* Username Field with Icon */}
          <div>
            <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
              Username
            </label>
            <div className="relative">
              <User className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. brgy532admin"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] transition-all"
                required
              />
            </div>
          </div>
{/* Password Field with Icon and Toggle */}
          <div>
            <label className="block text-[11px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-12 py-3 rounded-xl border border-slate-300 text-sm font-semibold text-slate-900 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0B2C6B] transition-all"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 bg-transparent border-0 cursor-pointer p-1"
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
            {/* FORGOT PASSWORD BUTTON */}
            <div className="flex justify-end mt-2">
              <button
                type="button"
                onClick={() => window.alert("Please contact the Barangay 532 IT Administrator to reset your password.")}
                className="text-[11px] font-bold text-slate-500 hover:text-[#0B2C6B] bg-transparent border-0 cursor-pointer transition-colors"
              >
                Forgot Password?
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-bold text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 mt-2 bg-[#0B2C6B] hover:bg-blue-900 disabled:bg-slate-400 text-white rounded-xl text-sm font-black tracking-wide cursor-pointer transition-all shadow-md border-0"
          >
            {isLoading ? "Authenticating..." : "Login to Panel"}
          </button>
        </form>

        <button
          type="button"
          onClick={onBack}
          className="mt-6 w-full text-center text-xs text-slate-500 hover:text-[#0B2C6B] font-bold bg-transparent border-0 cursor-pointer transition-colors"
        >
          ← Return to Public Portal
        </button>
      </div>
    </div>
  );
}