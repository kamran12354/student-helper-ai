import { useState } from "react";
import axios from "axios";

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async () => {
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      alert("Login successful");
      onLogin?.();
    } catch (err) {
      setError(err?.response?.data?.msg || "Login failed. Check credentials.");
    }
  };

  const register = async () => {
    setError("");

    try {
      await axios.post("http://localhost:5000/auth/register", {
        email,
        password,
      });

      alert("Account created. Please login now.");
    } catch (err) {
      setError(err?.response?.data?.msg || "Registration failed.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans p-4">
      <div className="p-8 sm:p-12 w-full max-w-md mx-auto bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-700 transform transition-all relative overflow-hidden">
        
        {/* Decorative background blur */}
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 rounded-full bg-blue-500/20 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 rounded-full bg-indigo-500/20 blur-3xl"></div>

        <div className="text-center mb-10 relative z-10">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 tracking-tight mb-2">Welcome Back</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">Login to your Student Helper AI</p>
        </div>
        
        <div className="space-y-5 relative z-10">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1">Email Address</label>
            <input
              className="block w-full p-4 bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none dark:text-slate-200 text-base"
              placeholder="you@student.edu"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 ml-1">Password</label>
            <input
              className="block w-full p-4 bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all outline-none dark:text-slate-200 text-base"
              placeholder="••••••••"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  login();
                }
              }}
            />
          </div>
          
          {error && <div className="text-sm font-bold text-red-600 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 p-4 rounded-xl text-center shadow-sm animate-pulse">{error}</div>}
          
          <div className="flex gap-4 pt-6">
            <button
              type="button"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-4 rounded-2xl flex-1 font-bold shadow-lg shadow-blue-500/30 transform hover:-translate-y-1 active:scale-95 transition-all duration-300 text-lg"
              onClick={login}
            >
              Login
            </button>
            <button
              type="button"
              className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-200 px-6 py-4 rounded-2xl flex-1 font-bold shadow-sm transform hover:-translate-y-1 active:scale-95 transition-all duration-300 text-lg"
              onClick={register}
            >
              Register
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;