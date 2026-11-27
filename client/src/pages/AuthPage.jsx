import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

function FloatingInput({ id, label, type = "text", value, onChange, icon, rightAction }) {
  return (
    <div className="relative pt-4">
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder=" "
        required
        className="peer w-full bg-transparent border-b border-slate-700 pb-2 pr-9 text-sm text-slate-100 focus:border-emerald-400 focus:outline-none transition-colors"
      />
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-0 top-4 text-sm text-slate-400 transition-all duration-200
          peer-focus:top-0 peer-focus:text-xs peer-focus:text-emerald-400
          peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:text-xs peer-[:not(:placeholder-shown)]:text-slate-400"
      >
        {label}
      </label>
      <div className="absolute right-0 bottom-2 text-slate-500 peer-focus:text-emerald-400 transition-colors">
        {rightAction || icon}
      </div>
    </div>
  );
}

const UserIcon = (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 20.118a7.5 7.5 0 0115 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.5-1.632z" />
  </svg>
);

const MailIcon = (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
  </svg>
);

const EyeIcon = ({ open }) =>
  open ? (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  ) : (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const initialMode = location.pathname === "/register" ? "register" : "login";
  const [mode, setMode] = useState(initialMode);
  const [curtainClass, setCurtainClass] = useState(
    initialMode === "register" ? "pos-register" : "pos-login"
  );
  const [contentPhase, setContentPhase] = useState("visible"); // visible | fading
  const [isAnimating, setIsAnimating] = useState(false);

  // Form fields
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const timersRef = useRef([]);

  useEffect(() => {
    return () => timersRef.current.forEach(clearTimeout);
  }, []);

  const switchMode = (targetMode) => {
    if (isAnimating || targetMode === mode) return;

    setIsAnimating(true);
    setError("");
    setShowPassword(false);
    setContentPhase("fading");
    setCurtainClass(targetMode === "register" ? "sweep-to-register" : "sweep-to-login");

    // Swap form content while the curtain fully covers the card
    const swapTimer = setTimeout(() => {
      setMode(targetMode);
      window.history.replaceState(null, "", targetMode === "register" ? "/register" : "/login");
      setContentPhase("visible");
    }, 520);

    // Lock into final resting state once animation ends
    const endTimer = setTimeout(() => {
      setCurtainClass(targetMode === "register" ? "pos-register" : "pos-login");
      setIsAnimating(false);
    }, 1060);

    timersRef.current.push(swapTimer, endTimer);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (mode === "login") {
        // Uses AuthContext.login(email, password) if defined, otherwise falls back to direct API
        if (login) {
          await login(email, password);
        } else {
          const res = await api.post("/auth/login", { email, password });
          localStorage.setItem("token", res.data.token);
        }
      } else {
        if (register) {
          await register(name, email, password);
        } else {
          const res = await api.post("/auth/register", { name, email, password });
          localStorage.setItem("token", res.data.token);
        }
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const isLogin = mode === "login";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 sm:p-6">
      {/* Unified Auth Card */}
      <div className="relative w-full max-w-[880px] min-h-[540px] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden flex">
        {/* Animated Diagonal Emerald Curtain (Desktop) */}
        <div className={`hidden md:block auth-curtain ${curtainClass}`} />

        {/* Overlay Welcome Copy inside the Curtain (Desktop) */}
        <div
          className={`hidden md:flex flex-col justify-center pointer-events-none absolute top-[40%] -translate-y-1/2 z-30 max-w-[270px] transition-all duration-300 ${
            isLogin ? "right-10 items-end text-right" : "left-10 items-start text-left"
          } ${
            contentPhase === "fading"
              ? "opacity-0 blur-sm scale-95"
              : "opacity-100 blur-0 scale-100"
          }`}
        >
          <span className="inline-block px-3 py-1 rounded-full border border-emerald-400/30 bg-emerald-950/50 text-[10px] font-semibold tracking-[0.2em] text-emerald-300 uppercase mb-4">
            SplitSettle
          </span>
          <h2 className="text-3xl font-serif font-bold tracking-tight text-amber-100 leading-tight">
            {isLogin ? "Welcome Back!" : "Welcome!"}
          </h2>
          <p className="mt-3 text-sm text-emerald-100/80 leading-relaxed">
            {isLogin
              ? "Pick up right where you left off. Track group balances and settle up in seconds."
              : "Create your account in seconds to split bills cleanly without the spreadsheet math."}
          </p>
        </div>

        {/* Form Container (Moves Left for Login, Right for Register) */}
        <div
          className={`relative z-10 w-full md:w-1/2 flex flex-col justify-center px-8 sm:px-12 py-12 transition-all duration-300 ${
            isLogin ? "md:mr-auto" : "md:ml-auto"
          } ${
            contentPhase === "fading"
              ? "opacity-0 blur-sm translate-y-1"
              : "opacity-100 blur-0 translate-y-0"
          }`}
        >
          {/* Mobile Brand Pill */}
          <div className="md:hidden mb-6">
            <span className="inline-block px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-950/60 text-[10px] font-semibold tracking-[0.2em] text-emerald-400 uppercase">
              SplitSettle
            </span>
          </div>

          <p className="text-[11px] font-semibold tracking-[0.18em] text-emerald-400 uppercase">
            {isLogin ? "Member Access" : "New Membership"}
          </p>
          <h1 className="text-3xl font-serif font-bold text-slate-100 mt-1">
            {isLogin ? "Sign In" : "Register"}
          </h1>

          {error && (
            <div className="mt-5 text-xs text-rose-300 bg-rose-950/50 border border-rose-800/70 rounded-lg px-3 py-2.5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {!isLogin && (
              <FloatingInput
                id="auth-name"
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                icon={UserIcon}
              />
            )}

            <FloatingInput
              id="auth-email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={MailIcon}
            />

            <FloatingInput
              id="auth-password"
              label="Password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              rightAction={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-slate-500 hover:text-emerald-400 transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon open={showPassword} />
                </button>
              }
            />

            <button
              type="submit"
              disabled={submitting || isAnimating}
              className="w-full mt-2 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-600 active:scale-[0.99] disabled:opacity-50 text-sm font-semibold text-white shadow-lg shadow-emerald-950/60 transition cursor-pointer"
            >
              {submitting
                ? isLogin
                  ? "Signing in..."
                  : "Creating account..."
                : isLogin
                ? "Sign In"
                : "Register"}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-slate-400">
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => switchMode(isLogin ? "register" : "login")}
              className="font-semibold text-emerald-400 hover:text-emerald-300 underline-offset-4 hover:underline cursor-pointer"
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}