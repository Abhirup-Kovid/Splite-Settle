import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/auth.css";

export default function AuthPage() {
  const { login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(location.pathname === "/register");

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState("");
  const [regLoading, setRegLoading] = useState(false);

  useEffect(() => {
    setIsRegister(location.pathname === "/register");
  }, [location.pathname]);

  const switchMode = (toRegister) => {
    setLoginError("");
    setRegError("");
    setIsRegister(toRegister);
    navigate(toRegister ? "/register" : "/login", { replace: true });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    try {
      await login(loginEmail.trim(), loginPassword);
      navigate("/dashboard", { replace: true, state: { showIntro: true } });
    } catch (err) {
      setLoginError(err.response?.data?.error || "Invalid email or password");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegError("");
    setRegLoading(true);
    try {
      await register(regName.trim(), regEmail.trim(), regPassword);
      navigate("/dashboard", { replace: true, state: { showIntro: true } });
    } catch (err) {
      setRegError(err.response?.data?.error || "Could not create account");
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className={`auth-card ${isRegister ? "is-register" : ""}`}>
        <div className="auth-gold-line" />

        {/* LEFT PANEL: SIGN IN */}
        <div className="auth-panel auth-panel--login">
          {/* Mobile Brand Header */}
          <div className="flex md:hidden items-center gap-2.5 mb-6">
            <img
              src="/favicon.jpg"
              alt="Split Settle"
              className="h-9 w-9 rounded-full object-cover shadow-[0_0_16px_rgba(212,175,55,0.3)]"
            />
            <span className="text-lg font-extrabold tracking-tight text-[#F2F1ED]">
              Split <span className="text-[#D4AF37]">Settle</span>
            </span>
          </div>

          <div className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              Welcome Back
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F2F1ED] mt-1">
              Sign in to your ledger
            </h1>
            <p className="text-xs text-[#9E978F] mt-1.5">
              Track group expenses, simplify debts, and settle up in seconds.
            </p>
          </div>

          {loginError && (
            <div className="mb-4 rounded-xl bg-[#710014]/35 border border-[#E85D75]/45 px-3.5 py-2.5 text-xs text-[#F2B8C2]">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D5CFC7]">Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37] transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D5CFC7]">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37] transition"
              />
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C66B] disabled:opacity-50 text-[#161616] font-bold text-sm shadow-lg shadow-black/50 transition cursor-pointer mt-2"
            >
              {loginLoading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="md:hidden text-xs text-[#9E978F] text-center mt-6">
            New to Split Settle?{" "}
            <button
              type="button"
              onClick={() => switchMode(true)}
              className="font-semibold text-[#D4AF37] hover:text-[#E5C66B] cursor-pointer"
            >
              Create an account
            </button>
          </p>
        </div>

        {/* RIGHT PANEL: CREATE ACCOUNT */}
        <div className="auth-panel auth-panel--register">
          {/* Mobile Brand Header */}
          <div className="flex md:hidden items-center gap-2.5 mb-6">
            <img
              src="/favicon.jpg"
              alt="Split Settle"
              className="h-9 w-9 rounded-full object-cover shadow-[0_0_16px_rgba(212,175,55,0.3)]"
            />
            <span className="text-lg font-extrabold tracking-tight text-[#F2F1ED]">
              Split <span className="text-[#D4AF37]">Settle</span>
            </span>
          </div>

          <div className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D4AF37]">
              Get Started
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F2F1ED] mt-1">
              Create your account
            </h1>
            <p className="text-xs text-[#9E978F] mt-1.5">
              Start splitting trips, rent, and dinners with zero friction.
            </p>
          </div>

          {regError && (
            <div className="mb-4 rounded-xl bg-[#710014]/35 border border-[#E85D75]/45 px-3.5 py-2.5 text-xs text-[#F2B8C2]">
              {regError}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D5CFC7]">Full Name</label>
              <input
                type="text"
                required
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="Abhirup Kovid"
                className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37] transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D5CFC7]">Email</label>
              <input
                type="email"
                required
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37] transition"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#D5CFC7]">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37] transition"
              />
            </div>

            <button
              type="submit"
              disabled={regLoading}
              className="w-full py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C66B] disabled:opacity-50 text-[#161616] font-bold text-sm shadow-lg shadow-black/50 transition cursor-pointer mt-2"
            >
              {regLoading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="md:hidden text-xs text-[#9E978F] text-center mt-6">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => switchMode(false)}
              className="font-semibold text-[#D4AF37] hover:text-[#E5C66B] cursor-pointer"
            >
              Sign in
            </button>
          </p>
        </div>

        {/* DESKTOP DIAGONAL CRIMSON CURTAIN */}
        <div className="auth-curtain">
          <div className="relative z-10 flex items-center gap-3">
            <img
              src="/favicon.jpg"
              alt="Split Settle"
              className="h-10 w-10 rounded-full object-cover shadow-[0_0_20px_rgba(212,175,55,0.35)]"
            />
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-[#F2F1ED] leading-none">
                Split <span className="text-[#D4AF37]">Settle</span>
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-[#E5C66B]/75 mt-1">
                Group Expense Ledger
              </span>
            </div>
          </div>

          <div className="relative z-10 space-y-4">
            <h2 className="text-3xl font-bold tracking-tight text-[#F2F1ED] leading-tight">
              {isRegister
                ? "Already part of a group?"
                : "Split bills cleanly, settle in seconds."}
            </h2>
            <p className="text-sm text-[#F2F1ED]/80 leading-relaxed max-w-xs">
              {isRegister
                ? "Sign back in to check your live balances, log new expenses, and clear pending settlements."
                : "Create an account to organize trips, roommates, and dinners with automatic debt simplification."}
            </p>
            <button
              type="button"
              onClick={() => switchMode(!isRegister)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#161616]/55 hover:bg-[#161616]/80 border border-[#D4AF37]/50 text-sm font-semibold text-[#E5C66B] transition cursor-pointer"
            >
              {isRegister ? "Sign In Instead →" : "Create Account →"}
            </button>
          </div>

          <p className="relative z-10 text-[11px] text-[#F2F1ED]/55">
            © {new Date().getFullYear()} Split Settle · Built by Abhirup Kovid
          </p>
        </div>
      </div>
    </div>
  );
}