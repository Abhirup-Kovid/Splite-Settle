import { useState } from "react";
import { TransitionLink } from "../context/TransitionContext";
import { getIntroMuted, setIntroMuted } from "../utils/shatterSound";
import ScrollReveal from "./ScrollReveal";

const LINK_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Home", to: "/" },
      { label: "Overview", to: "/dashboard", state: { filter: "all" } },
      { label: "Unsettled", to: "/dashboard", state: { filter: "pending" } },
      { label: "New Group", to: "/dashboard", state: { openCreate: true } },
    ],
  },
  {
    title: "Features",
    links: [
      { label: "Equal Splits", to: "/features" },
      { label: "Exact Splits", to: "/features", badge: "Live" },
      { label: "Debt Simplifier", to: "/features" },
      { label: "Settlement Log", to: "/features" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "About Us", to: "/about" },
      { label: "GitHub Repo", external: "https://github.com/Abhirup-Kovid" },
      { label: "LinkedIn", external: "https://www.linkedin.com/in/abhirup-kovid-686b2830b" },
      { label: "Security", to: "/features" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#privacy" },
      { label: "Terms", href: "#terms" },
      { label: "Cookies", href: "#cookies" },
      { label: "Licenses", href: "#licenses" },
    ],
  },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [soundOn, setSoundOn] = useState(() => !getIntroMuted());

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  const handleToggleSound = () => {
    const nextSoundOn = !soundOn;
    setSoundOn(nextSoundOn);
    setIntroMuted(!nextSoundOn);
  };

  return (
    <footer className="px-5 sm:px-8 pt-6 pb-8 mt-auto">
      <ScrollReveal variant="up" duration={820} threshold={0.08} className="max-w-6xl mx-auto">
        {/* Frosted Obsidian-Crimson Glass Shell */}
        <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/20 bg-gradient-to-b from-[#211A1B]/95 via-[#1B1718]/92 to-[#141212]/98 backdrop-blur-xl shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(242,241,237,0.08)]">
          {/* Static Ambient Crimson & Gold Glass Reflections */}
          <div className="pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-[#710014]/35 blur-3xl" />
          <div className="pointer-events-none absolute top-10 right-1/4 h-56 w-72 rounded-full bg-[#D4AF37]/10 blur-3xl" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/45 to-transparent" />

          {/* Main Footer Content */}
          <div className="relative z-10 px-6 sm:px-9 pt-8 sm:pt-10 pb-6 space-y-8">
            {/* Top Row: Brand & Newsletter (Left) + Nested Glass Link Tray (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column */}
              <div className="lg:col-span-5 space-y-5">
                <TransitionLink to="/" className="inline-flex items-center gap-2.5 group">
                  <img
                    src="/favicon.jpg"
                    alt="Split Settle"
                    className="h-8 w-8 rounded-full object-cover shadow-[0_0_16px_rgba(212,175,55,0.3)] group-hover:scale-105 transition-transform"
                  />
                  <span className="text-base font-bold tracking-tight text-[#F2F1ED]">
                    Split <span className="text-[#D4AF37]">Settle</span>
                  </span>
                </TransitionLink>

                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F2F1ED] leading-tight max-w-xs">
                  Split bills cleanly, settle in seconds.
                </h3>

                {/* Pill Subscribe Form */}
                <div className="max-w-sm space-y-2">
                  <form
                    onSubmit={handleSubscribe}
                    className="flex items-center rounded-full border border-[#352C2E] bg-[#141212]/85 p-1.5 shadow-inner focus-within:border-[#D4AF37]/60 transition-colors"
                  >
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (subscribed) setSubscribed(false);
                      }}
                      placeholder="you@email.com"
                      required
                      className="flex-1 min-w-0 bg-transparent px-3.5 py-1.5 text-xs sm:text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="shrink-0 px-4 py-1.5 rounded-full bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-xs font-bold shadow-md shadow-black/50 transition cursor-pointer"
                    >
                      {subscribed ? "Joined ✓" : "Subscribe"}
                    </button>
                  </form>
                  <p className="text-[11px] text-[#8E8880] pl-2">
                    {subscribed
                      ? "You're on the list for Split Settle updates."
                      : "Smart split tips & release notes. Unsubscribe anytime."}
                  </p>
                </div>
              </div>

              {/* Right Column: Nested Frosted Glass Link Container */}
              <div className="lg:col-span-7 rounded-2xl border border-[#332B2C] bg-[#161314]/60 backdrop-blur-md p-5 sm:p-6 shadow-[inset_0_1px_0_rgba(242,241,237,0.06)]">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  {LINK_COLUMNS.map((col) => (
                    <div key={col.title} className="space-y-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9E978F]">
                        {col.title}
                      </p>
                      <ul className="space-y-2">
                        {col.links.map((item) => (
                          <li key={item.label}>
                            {item.to ? (
                              <TransitionLink
                                to={item.to}
                                state={item.state}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D5CFC7] hover:text-[#D4AF37] transition-colors"
                              >
                                <span>{item.label}</span>
                                {item.badge && (
                                  <span className="px-1.5 py-0.5 rounded-full bg-[#710014]/55 border border-[#D4AF37]/40 text-[9px] font-semibold text-[#E5C66B] leading-none">
                                    {item.badge}
                                  </span>
                                )}
                              </TransitionLink>
                            ) : item.external ? (
                              <a
                                href={item.external}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D5CFC7] hover:text-[#D4AF37] transition-colors"
                              >
                                {item.label}
                              </a>
                            ) : (
                              <a
                                href={item.href}
                                onClick={(e) => e.preventDefault()}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D5CFC7] hover:text-[#D4AF37] transition-colors"
                              >
                                {item.label}
                              </a>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Middle Utility Row: Copyright & Status | Creator Credit | Socials & SFX */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-4 border-t border-[#2D2627]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#9E978F]">
                <span>© {new Date().getFullYear()} Split Settle</span>
                <span className="inline-flex items-center gap-1.5 text-[#D5CFC7]">
                  <span className="h-2 w-2 rounded-full bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.9)]" />
                  All systems normal
                </span>
              </div>

              {/* Creator Credit Pill */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-[#332B2C] bg-[#141212]/75 text-xs text-[#9E978F]">
                <span>Designed &amp; built by</span>
                <a
                  href="https://github.com/Abhirup-Kovid"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#D4AF37] hover:text-[#E5C66B] transition-colors"
                >
                  Abhirup Kovid
                </a>
              </div>

              <div className="flex items-center gap-3">
                {/* Social Icon Pill */}
                <div className="inline-flex items-center gap-1 rounded-full border border-[#332B2C] bg-[#141212]/75 px-2 py-1">
                  <a
                    href="#x"
                    onClick={(e) => e.preventDefault()}
                    aria-label="X"
                    className="h-6 w-6 rounded-full flex items-center justify-center text-[#9E978F] hover:text-[#D4AF37] hover:bg-[#262122] transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/abhirup-kovid-686b2830b"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="h-6 w-6 rounded-full flex items-center justify-center text-[#9E978F] hover:text-[#D4AF37] hover:bg-[#262122] transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M4.98 3.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5zM3 9h4v12H3zm7 0h3.8v1.7h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6v6.3h-4v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9V21h-4z" />
                    </svg>
                  </a>
                  <a
                    href="https://github.com/Abhirup-Kovid"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="GitHub"
                    className="h-6 w-6 rounded-full flex items-center justify-center text-[#9E978F] hover:text-[#D4AF37] hover:bg-[#262122] transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                    </svg>
                  </a>
                  <a
                    href="#mail"
                    onClick={(e) => e.preventDefault()}
                    aria-label="Email"
                    className="h-6 w-6 rounded-full flex items-center justify-center text-[#9E978F] hover:text-[#D4AF37] hover:bg-[#262122] transition"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.9" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                  </a>
                </div>

                {/* Intro SFX Pill Toggle */}
                <button
                  type="button"
                  onClick={handleToggleSound}
                  className="inline-flex items-center gap-2 text-xs text-[#9E978F] hover:text-[#F2F1ED] transition cursor-pointer"
                  aria-label="Toggle intro sound effects"
                >
                  <span>{soundOn ? "Intro SFX" : "Muted"}</span>
                  <span
                    className={`relative inline-flex h-5 w-9 items-center rounded-full border transition-colors ${
                      soundOn
                        ? "bg-[#710014]/55 border-[#D4AF37]/50"
                        : "bg-[#262122] border-[#383032]"
                    }`}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                        soundOn
                          ? "translate-x-4.5 bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.85)]"
                          : "translate-x-0.5 bg-[#7E7870]"
                      }`}
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Giant Clipped Display Wordmark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none relative -mt-2 sm:-mt-5 -mb-4 sm:-mb-7 px-4 text-center overflow-hidden"
          >
            <p className="font-black tracking-tighter leading-[0.82] text-[clamp(3rem,10.5vw,8.4rem)] bg-gradient-to-b from-[#F2F1ED]/30 via-[#D4AF37]/22 to-[#161616]/0 bg-clip-text text-transparent">
              Split Settle
            </p>
          </div>
        </div>
      </ScrollReveal>
    </footer>
  );
}