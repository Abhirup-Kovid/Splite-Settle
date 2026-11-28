import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { TransitionLink } from "../context/TransitionContext";
import PublicLayout from "../components/PublicLayout";
import BlueprintTitle from "../components/BlueprintTitle";
import ScrollReveal from "../components/ScrollReveal";

const DEMO_SCENARIOS = [
  {
    id: "goa",
    label: "Goa Weekend",
    members: 4,
    total: "₹14,800.00",
    expenses: [
      { title: "Beachfront Villa", paidBy: "Abhirup", amount: "₹9,600.00", type: "Equal" },
      { title: "Scooter Rentals", paidBy: "Rohan", amount: "₹2,400.00", type: "Equal" },
      { title: "Shack Dinner", paidBy: "Meera", amount: "₹2,800.00", type: "Exact" },
    ],
    transfers: [
      { from: "Karan", to: "Abhirup", amount: "₹3,700.00" },
      { from: "Rohan", to: "Abhirup", amount: "₹1,300.00" },
      { from: "Meera", to: "Abhirup", amount: "₹900.00" },
    ],
  },
  {
    id: "flat",
    label: "Flat 402 Bills",
    members: 3,
    total: "₹6,900.00",
    expenses: [
      { title: "Electricity & Wi-Fi", paidBy: "Meera", amount: "₹3,900.00", type: "Equal" },
      { title: "Monthly Groceries", paidBy: "Abhirup", amount: "₹3,000.00", type: "Exact" },
    ],
    transfers: [
      { from: "Rohan", to: "Meera", amount: "₹1,600.00" },
      { from: "Rohan", to: "Abhirup", amount: "₹700.00" },
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create a Group",
    desc: "Spin up a ledger for a trip, flatmates, or Friday dinner and invite friends by email in seconds.",
  },
  {
    step: "02",
    title: "Split Equal or Exact",
    desc: "Log shared bills with equal shares or custom rupee amounts—computed in exact integer paise so rounding never drifts.",
  },
  {
    step: "03",
    title: "Settle in Fewer Transfers",
    desc: "Our debt simplifier collapses tangled group IOUs into the fewest possible UPI or cash settlements.",
  },
];

const ARCHITECTURE_METRICS = [
  { value: "₹0.01", label: "Paise-Exact Ledger", sub: "Zero floating-point rounding drift" },
  { value: "Min-Flow", label: "Debt Simplifier", sub: "Minimal transfers to zero every group" },
  { value: "1-Tap", label: "UPI & Cash Logs", sub: "Instant partial or full repayments" },
];

export default function LandingPage() {
  const { user } = useAuth();
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [settledDemo, setSettledDemo] = useState(false);

  const scenario = DEMO_SCENARIOS[scenarioIndex];

  const handleSwitchScenario = (idx) => {
    setScenarioIndex(idx);
    setSettledDemo(false);
  };

  return (
    <PublicLayout>
      {/* SECTION 1: DOMINATING FULL-VIEWPORT EDITORIAL HERO */}
      <section className="relative min-h-[calc(100vh-74px)] flex flex-col justify-between overflow-x-clip ss-hero-texture px-5 sm:px-8 lg:px-12 pt-8 pb-10 sm:pt-10 sm:pb-12 border-b border-[#2A2324]">
        {/* Ambient Crimson & Gold Atmospheric Glows */}
        <div className="pointer-events-none absolute -top-24 left-1/4 h-[30rem] w-[30rem] rounded-full bg-[#710014]/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-1/5 h-[24rem] w-[24rem] rounded-full bg-[#D4AF37]/10 blur-3xl" />

        {/* Top Telemetry Strip */}
        <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#9E978F]">
          <div className="inline-flex items-center gap-2 text-[#D5CFC7]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.95)]" />
            <span>Precision Group Expense Ledger</span>
          </div>
          <span className="hidden md:inline text-[#8E8880]">
            EQUAL &amp; EXACT SPLITS / DEBT SIMPLIFICATION
          </span>
          <span className="text-[#D4AF37]/80">SPLIT SETTLE // 2026</span>
        </div>

        {/* Center Staggered Massive 3-Line Display Headline */}
        <div className="relative z-10 max-w-7xl w-full mx-auto my-auto py-12 sm:py-16">
          <div className="space-y-2 sm:space-y-3">
            {/* Line 1 */}
            <div className="sm:pl-[2%]">
              <BlueprintTitle
                as="h1"
                className="text-[clamp(2.85rem,7.8vw,7.2rem)] font-black tracking-[-0.04em] leading-[0.98]"
                segments={[{ text: "Split bills cleanly.", tone: "pearl" }]}
              />
            </div>

            {/* Line 2 (Staggered & Muted Metallic) */}
            <div className="sm:pl-[11%]">
              <BlueprintTitle
                as="div"
                className="text-[clamp(2.85rem,7.8vw,7.2rem)] font-black tracking-[-0.04em] leading-[0.98]"
                segments={[{ text: "Taming group math.", tone: "muted" }]}
              />
            </div>

            {/* Line 3 (Deep Stagger + Gold Editorial Italic Serif) */}
            <div className="sm:pl-[19%]">
              <BlueprintTitle
                as="div"
                className="text-[clamp(2.85rem,7.8vw,7.2rem)] font-black tracking-[-0.04em] leading-[1.02]"
                segments={[
                  { text: "Settling ", tone: "pearl" },
                  { text: "in seconds.", tone: "gold", italic: true, serif: true },
                ]}
              />
            </div>
          </div>

          {/* Right-Edge Vertical Scroll Indicator */}
          <a
            href="#live-ledger"
            className="hidden lg:flex flex-col items-center gap-3 absolute right-0 top-1/2 -translate-y-1/2 text-[#8E8880] hover:text-[#D4AF37] transition"
            aria-label="Scroll to interactive ledger"
          >
            <span className="font-mono text-[10px] tracking-[0.28em] uppercase [writing-mode:vertical-rl]">
              Scroll To Explore
            </span>
            <span className="w-px h-12 bg-gradient-to-b from-[#D4AF37]/70 to-transparent" />
          </a>
        </div>

        {/* Bottom 3-Column Editorial Bar */}
        <div className="relative z-10 max-w-7xl w-full mx-auto pt-6 border-t border-[#2E2728]/80 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          {/* Left Identity Badge */}
          <div className="lg:col-span-3 flex items-center gap-3.5">
            <img
              src="/favicon.jpg"
              alt="Split Settle"
              className="h-11 w-11 rounded-full object-cover border border-[#D4AF37]/40 shadow-[0_0_20px_rgba(212,175,55,0.28)] shrink-0"
            />
            <div>
              <p className="text-sm font-bold text-[#F2F1ED] leading-tight">Split Settle</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8E8880] mt-0.5">
                Paise-Exact Engine · INR
              </p>
            </div>
          </div>

          {/* Center Editorial Summary */}
          <p className="lg:col-span-5 text-sm sm:text-[15px] text-[#B8B1A8] leading-relaxed">
            Built for trips, flatmates, and shared nights out. Log expenses in seconds, simplify
            multi-way IOUs automatically, and settle every balance down to the exact paisa without
            touching a spreadsheet.
          </p>

          {/* Right Action Pills */}
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end items-center gap-3">
            <a
              href="#live-ledger"
              className="px-6 py-3 rounded-full bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-xs sm:text-sm font-bold shadow-[0_14px_34px_-10px_rgba(212,175,55,0.55)] transition"
            >
              Explore Live Ledger ↓
            </a>
            <TransitionLink
              to={user ? "/dashboard" : "/register"}
              className="px-6 py-3 rounded-full bg-[#1B1718] hover:bg-[#262022] border border-[#3B3234] hover:border-[#D4AF37]/45 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F2F1ED] transition"
            >
              {user ? "Dashboard ↗" : "Get Started ↗"}
            </TransitionLink>
          </div>
        </div>
      </section>

      {/* SECTION 2: DEDICATED INTERACTIVE LIVE LEDGER SHOWCASE */}
      <section
        id="live-ledger"
        className="relative max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-36 space-y-14"
      >
        <ScrollReveal variant="up" duration={820} className="max-w-3xl space-y-4">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF37]">
            01 // Interactive Preview
          </p>
          <BlueprintTitle
            as="h2"
            className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06]"
            segments={[
              { text: "See tangled IOUs collapse ", tone: "pearl" },
              { text: "in real time.", tone: "gold", italic: true, serif: true },
            ]}
          />
          <p className="text-base sm:text-lg text-[#9E978F] leading-relaxed">
            Switch between real group scenarios below and simulate settling up to watch the minimum
            transfer engine clear every net balance.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Preview Card */}
          <ScrollReveal variant="scale" duration={860} className="lg:col-span-7">
            <div className="relative h-full rounded-3xl border border-[#D4AF37]/28 bg-gradient-to-b from-[#211A1B]/95 via-[#1B1718]/95 to-[#141212] p-6 sm:p-8 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.95),0_0_45px_-14px_rgba(113,0,20,0.45)] flex flex-col justify-between">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/55 to-transparent" />

              <div>
                {/* Scenario Switcher Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-[#2C2627]">
                  <div className="inline-flex rounded-full bg-[#141212] border border-[#352C2E] p-1">
                    {DEMO_SCENARIOS.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSwitchScenario(idx)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                          idx === scenarioIndex
                            ? "bg-[#710014] text-[#F2F1ED] border border-[#D4AF37]/35"
                            : "text-[#9E978F] hover:text-[#F2F1ED]"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                  <span className="font-mono text-xs font-semibold text-[#D4AF37]">
                    {scenario.members} members · {scenario.total}
                  </span>
                </div>

                {/* Recent Expenses Preview */}
                <div className="py-5 space-y-3">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8E8880]">
                    Logged Expenses
                  </p>
                  {scenario.expenses.map((exp) => (
                    <div
                      key={exp.title}
                      className="flex items-center justify-between rounded-xl bg-[#141212]/90 border border-[#2A2425] px-4 py-3"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#F2F1ED]">{exp.title}</p>
                        <p className="text-xs text-[#8E8880]">
                          Paid by {exp.paidBy} ·{" "}
                          <span className="text-[#D4AF37]">{exp.type}</span>
                        </p>
                      </div>
                      <span className="text-sm font-bold text-[#F2F1ED]">{exp.amount}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Simplified Settlements Preview */}
              <div className="pt-5 border-t border-[#2C2627] space-y-3">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8E8880]">
                    Simplified Settlements
                  </p>
                  <button
                    type="button"
                    onClick={() => setSettledDemo((prev) => !prev)}
                    className="text-xs font-semibold text-[#D4AF37] hover:text-[#E5C66B] cursor-pointer"
                  >
                    {settledDemo ? "Reset Preview" : "Simulate Settle ✓"}
                  </button>
                </div>

                {settledDemo ? (
                  <div className="rounded-xl bg-[#710014]/25 border border-[#D4AF37]/40 p-5 text-center space-y-1">
                    <p className="text-sm font-bold text-[#D4AF37]">All Balances Squared Away ✓</p>
                    <p className="text-xs text-[#D5CFC7]">
                      Every member in {scenario.label} is now at ₹0.00 net balance.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {scenario.transfers.map((t, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-xl bg-[#161314] border border-[#332B2C] px-4 py-3 text-xs sm:text-sm"
                      >
                        <span className="text-[#D5CFC7]">
                          <strong className="text-[#E85D75]">{t.from}</strong>{" "}
                          <span className="text-[#8E8880] mx-1.5">→</span>{" "}
                          <strong className="text-[#D4AF37]">{t.to}</strong>
                        </span>
                        <span className="font-bold text-[#F2F1ED]">{t.amount}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </ScrollReveal>

          {/* Right Vertical Architecture Metrics Stack */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-5">
            {ARCHITECTURE_METRICS.map((m, idx) => (
              <ScrollReveal
                key={m.label}
                variant="left"
                delay={idx * 130}
                className="flex-1 rounded-2xl border border-[#2E292A] hover:border-[#D4AF37]/40 bg-[#1D1A1B]/90 p-6 flex flex-col justify-center transition-colors"
              >
                <p className="text-3xl sm:text-4xl font-black tracking-tight text-[#D4AF37]">
                  {m.value}
                </p>
                <p className="text-base font-bold text-[#F2F1ED] mt-2">{m.label}</p>
                <p className="text-xs sm:text-sm text-[#9E978F] mt-1">{m.sub}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: 3-STEP WORKFLOW WITH GENEROUS VERTICAL RHYTHM */}
      <section className="border-t border-[#262021] bg-[#141212]/60">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-36 space-y-14">
          <ScrollReveal
            variant="up"
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
          >
            <div className="space-y-3 max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF37]">
                02 // How It Works
              </p>
              <BlueprintTitle
                as="h2"
                className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.06]"
                segments={[
                  { text: "From group receipt to ", tone: "pearl" },
                  { text: "₹0.00 in three steps.", tone: "gold", italic: true, serif: true },
                ]}
              />
            </div>
            <TransitionLink
              to="/features"
              className="font-mono text-xs uppercase tracking-[0.18em] text-[#D4AF37] hover:text-[#E5C66B] transition shrink-0"
            >
              See all features →
            </TransitionLink>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map((item, idx) => (
              <ScrollReveal
                key={item.step}
                variant="up"
                delay={idx * 140}
                className="rounded-3xl border border-[#2E292A] hover:border-[#D4AF37]/45 bg-[#1D1A1B]/95 p-7 sm:p-8 space-y-4 transition-colors"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#710014]/50 border border-[#D4AF37]/35 font-mono text-xs font-bold text-[#E5C66B]">
                  {item.step}
                </span>
                <h3 className="text-xl font-bold text-[#F2F1ED]">{item.title}</h3>
                <p className="text-sm text-[#9E978F] leading-relaxed">{item.desc}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: CLOSING CRIMSON-GOLD CTA */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32">
        <ScrollReveal
          variant="scale"
          duration={860}
          className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#710014]/65 via-[#221719] to-[#1A1718] px-6 py-14 sm:p-16 text-center space-y-6 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)]"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/55 to-transparent" />
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#E5C66B]">
            Ready When You Are
          </p>
          <BlueprintTitle
            as="h2"
            className="text-3xl sm:text-5xl font-black tracking-tight max-w-3xl mx-auto leading-[1.08]"
            segments={[
              { text: "Retire the group-trip ", tone: "pearl" },
              { text: "spreadsheet.", tone: "gold", italic: true, serif: true },
            ]}
          />
          <p className="text-sm sm:text-base text-[#D5CFC7]/90 max-w-xl mx-auto">
            Create your free Split Settle ledger in under 30 seconds and keep every shared expense
            transparent from day one.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <TransitionLink
              to={user ? "/dashboard" : "/register"}
              className="px-7 py-3.5 rounded-full bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-sm font-bold shadow-lg shadow-black/50 transition"
            >
              {user ? "Open Dashboard →" : "Create Free Account →"}
            </TransitionLink>
            <TransitionLink
              to="/about"
              className="px-7 py-3.5 rounded-full bg-[#161616]/75 hover:bg-[#161616] border border-[#D4AF37]/35 text-sm font-semibold text-[#F2F1ED] transition"
            >
              Read Our Story
            </TransitionLink>
          </div>
        </ScrollReveal>
      </section>
    </PublicLayout>
  );
}