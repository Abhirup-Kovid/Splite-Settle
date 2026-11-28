import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { TransitionLink } from "../context/TransitionContext";
import DeveloperBadge from "./DeveloperBadge";
import Footer from "./Footer";

const PUBLIC_LINKS = [
  { label: "Home", to: "/" },
  { label: "Features", to: "/features" },
  { label: "About", to: "/about" },
];

export default function PublicLayout({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#161616] text-[#F2F1ED] flex flex-col">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#D4AF37]/15 bg-[#161616]/85 backdrop-blur-xl shadow-[0_14px_40px_-16px_rgba(0,0,0,0.95)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />

        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-[74px] flex items-center justify-between gap-4">
          {/* Brand Lockup */}
          <TransitionLink to="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/favicon.jpg"
              alt="Split Settle"
              className="h-9 w-9 rounded-full object-cover shadow-[0_0_18px_rgba(212,175,55,0.28)] group-hover:rotate-12 group-hover:scale-105 transition-transform duration-300"
            />
            <div>
              <span className="block text-base font-extrabold tracking-tight text-[#F2F1ED] leading-none">
                Split <span className="text-[#D4AF37]">Settle</span>
              </span>
              <span className="block text-[10px] tracking-wider uppercase text-[#8E8880] mt-0.5">
                Expense Ledger
              </span>
            </div>
          </TransitionLink>

          {/* Center Pill Navigation (Desktop) with Rotating AK Signature Badge */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-1 rounded-full border border-[#D4AF37]/25 bg-[#1B1718]/90 p-1 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.9)]"
          >
            <DeveloperBadge size="md" />
            <span className="h-4 w-px bg-[#D4AF37]/20 mx-1" aria-hidden="true" />

            {PUBLIC_LINKS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <TransitionLink
                  key={item.to}
                  to={item.to}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    active
                      ? "bg-gradient-to-b from-[#E5C66B] to-[#D4AF37] text-[#161616] shadow-[0_4px_14px_-4px_rgba(212,175,55,0.55)]"
                      : "text-[#D5CFC7] hover:text-[#F2F1ED] hover:bg-[#D4AF37]/10"
                  }`}
                >
                  {item.label}
                </TransitionLink>
              );
            })}
          </nav>

          {/* Right Auth / Dashboard Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {user ? (
              <TransitionLink
                to="/dashboard"
                className="px-4 py-2 rounded-full bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-xs font-bold shadow-lg shadow-black/50 transition"
              >
                Open Dashboard →
              </TransitionLink>
            ) : (
              <>
                <TransitionLink
                  to="/login"
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[#D5CFC7] hover:text-[#F2F1ED] transition"
                >
                  Sign In
                </TransitionLink>
                <TransitionLink
                  to="/register"
                  className="px-4 py-2 rounded-full bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-xs font-bold shadow-lg shadow-black/50 transition"
                >
                  Get Started
                </TransitionLink>
              </>
            )}
          </div>

          {/* Mobile AK Badge + Menu Button */}
          <div className="md:hidden flex items-center gap-2.5">
            <DeveloperBadge size="sm" showTooltip={false} />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#2E292A] bg-[#1E1B1C] text-[#F2F1ED] hover:text-[#D4AF37] cursor-pointer"
            >
              {mobileOpen ? "✕" : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#2E292A] bg-[#1A1718]/95 backdrop-blur-xl px-5 py-4 space-y-3">
            <div className="space-y-1">
              {PUBLIC_LINKS.map((item) => {
                const active = location.pathname === item.to;
                return (
                  <TransitionLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      active
                        ? "bg-[#D4AF37] text-[#161616]"
                        : "text-[#D5CFC7] hover:bg-[#262122]"
                    }`}
                  >
                    {item.label}
                  </TransitionLink>
                );
              })}
            </div>
            <div className="pt-2 border-t border-[#2E292A] flex items-center gap-2">
              {user ? (
                <TransitionLink
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-[#D4AF37] text-[#161616] text-sm font-bold"
                >
                  Open Dashboard →
                </TransitionLink>
              ) : (
                <>
                  <TransitionLink
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl border border-[#352C2E] bg-[#141212] text-sm font-semibold text-[#F2F1ED]"
                  >
                    Sign In
                  </TransitionLink>
                  <TransitionLink
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl bg-[#D4AF37] text-sm font-bold text-[#161616]"
                  >
                    Get Started
                  </TransitionLink>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1">{children}</main>
      <Footer />
    </div>
  );
}