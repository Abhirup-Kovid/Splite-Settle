import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { TransitionLink } from "../context/TransitionContext";
import PublicLayout from "../components/PublicLayout";
import BlueprintTitle from "../components/BlueprintTitle";
import ScrollReveal from "../components/ScrollReveal";

const LEDGER_PILLARS = [
  { value: "₹0.01", label: "Paise Precision", sub: "Stored & computed as integers" },
  { value: "0", label: "Rounding Ghosts", sub: "No floating-point drift ever" },
  { value: "Min-Flow", label: "Graph Netting", sub: "Fewest possible transfers" },
  { value: "100%", label: "Audit Clarity", sub: "Every split & payment logged" },
];

const PRINCIPLES = [
  {
    num: "01",
    title: "Clarity Over Clutter",
    desc: "Shared money gets stressful when numbers are buried behind popups and noisy menus. Split Settle puts net balances and next actions front and center.",
  },
  {
    num: "02",
    title: "Exact Math, Always",
    desc: "Financial totals are handled in integer paise from database to UI so every group balances down to the last ₹0.01.",
  },
  {
    num: "03",
    title: "Respect Friends' Time",
    desc: "Log a bill in five seconds, simplify multi-way debts automatically, and settle up with clear notes—no follow-up spreadsheets required.",
  },
];

const ARCHITECTURE_STACK = [
  {
    layer: "Frontend",
    tech: "React · Tailwind CSS",
    desc: "Fast client-side routing, real-time exact-split validation, and a high-contrast dark obsidian ledger built for readability.",
  },
  {
    layer: "API Layer",
    tech: "Node.js · Express",
    desc: "RESTful endpoints with server-side group role enforcement, atomic validations, and exact integer arithmetic.",
  },
  {
    layer: "Persistence",
    tech: "PostgreSQL",
    desc: "Relational schema linking groups, memberships, itemized expense splits, and chronological settlement records with strict integrity.",
  },
  {
    layer: "Settlement Engine",
    tech: "Greedy Net-Balance Simplifier",
    desc: "Collapses multi-person debt chains (A → B → C) into direct net transfers so everyone pays once and moves on.",
  },
];

const FAQS = [
  {
    q: "Why store amounts in integer paise instead of regular decimals?",
    a: "Standard floating-point math in JavaScript can produce tiny drift errors (like 0.1 + 0.2 = 0.30000000000000004). By converting every rupee into integer paise before storing and splitting, every group ledger reconciles to ₹0.00 down to the last paisa.",
  },
  {
    q: "How does automatic debt simplification work?",
    a: "Instead of tracking every pairwise IOU separately, Split Settle calculates each member's single net balance across all group expenses and settlements, then pairs net debtors directly with net creditors to minimize total transfers.",
  },
  {
    q: "Can someone settle only part of what they owe?",
    a: "Yes. You can log a partial or full payment with quick method tags (UPI, Cash, Bank Transfer, Card) and custom notes. If anything is entered by mistake, you can undo it cleanly from the settlement log.",
  },
  {
    q: "Who can add members or delete a group?",
    a: "The group creator is assigned the admin role and controls member additions and group deletion behind confirmation modals and server-verified role checks, preventing accidental wipes.",
  },
];

export default function AboutPage() {
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <PublicLayout>
      {/* SECTION 0: DOMINATING FULL-VIEWPORT ABOUT HERO */}
      <section className="relative min-h-[calc(100vh-74px)] flex flex-col justify-between overflow-x-clip ss-hero-texture px-5 sm:px-8 lg:px-12 pt-8 pb-10 sm:pt-10 sm:pb-12 border-b border-[#2A2324]">
        <div className="pointer-events-none absolute -top-20 left-1/3 h-[28rem] w-[28rem] rounded-full bg-[#710014]/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-12 right-1/4 h-[22rem] w-[22rem] rounded-full bg-[#D4AF37]/10 blur-3xl" />

        {/* Telemetry Strip */}
        <div className="relative z-10 max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#9E978F]">
          <div className="inline-flex items-center gap-2 text-[#D5CFC7]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.95)]" />
            <span>About Split Settle</span>
          </div>
          <span className="hidden md:inline text-[#8E8880]">
            CRAFTED FOR TRANSPARENT GROUP FINANCE
          </span>
          <span className="text-[#D4AF37]/80">STORY // MANIFESTO</span>
        </div>

        {/* Staggered 3-Line Dominating Headline */}
        <div className="relative z-10 max-w-7xl w-full mx-auto my-auto py-12 sm:py-16">
          <div className="space-y-2 sm:space-y-3">
            <div className="sm:pl-[2%]">
              <BlueprintTitle
                as="h1"
                className="text-[clamp(2.75rem,7.5vw,7rem)] font-black tracking-[-0.04em] leading-[0.98]"
                segments={[{ text: "Shared moments", tone: "pearl" }]}
              />
            </div>
            <div className="sm:pl-[12%]">
              <BlueprintTitle
                as="div"
                className="text-[clamp(2.75rem,7.5vw,7rem)] font-black tracking-[-0.04em] leading-[0.98]"
                segments={[{ text: "shouldn't end with", tone: "muted" }]}
              />
            </div>
            <div className="sm:pl-[22%]">
              <BlueprintTitle
                as="div"
                className="text-[clamp(2.75rem,7.5vw,7rem)] font-black tracking-[-0.04em] leading-[1.02]"
                segments={[{ text: "awkward math.", tone: "gold", italic: true, serif: true }]}
              />
            </div>
          </div>

          <a
            href="#origin-story"
            className="hidden lg:flex flex-col items-center gap-3 absolute right-0 top-1/2 -translate-y-1/2 text-[#8E8880] hover:text-[#D4AF37] transition"
            aria-label="Scroll to our story"
          >
            <span className="font-mono text-[10px] tracking-[0.28em] uppercase [writing-mode:vertical-rl]">
              Scroll To Read
            </span>
            <span className="w-px h-12 bg-gradient-to-b from-[#D4AF37]/70 to-transparent" />
          </a>
        </div>

        {/* Bottom Lead-In Strip */}
        <div className="relative z-10 max-w-7xl w-full mx-auto pt-6 border-t border-[#2E2728]/80 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <p className="text-sm sm:text-base text-[#B8B1A8] max-w-2xl leading-relaxed">
            Split Settle started from a familiar frustration: returning from a great group trip or
            closing out monthly flat bills only to spend an hour untangling who paid for what in a
            chat thread.
          </p>
          <a
            href="#origin-story"
            className="shrink-0 self-start md:self-auto px-6 py-3 rounded-full bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-xs sm:text-sm font-bold shadow-[0_14px_34px_-10px_rgba(212,175,55,0.55)] transition"
          >
            Read The Story ↓
          </a>
        </div>
      </section>

      {/* SECTION 1: THE ORIGIN & WHY WE BUILT IT */}
      <section
        id="origin-story"
        className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-36 space-y-16"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <ScrollReveal variant="up" duration={820} className="lg:col-span-6 space-y-5">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF37]">
              01 // The Origin
            </p>
            <BlueprintTitle
              as="h2"
              className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.06]"
              segments={[
                { text: "Built to replace ", tone: "pearl" },
                { text: "midnight spreadsheets.", tone: "gold", italic: true, serif: true },
              ]}
            />
            <p className="text-base text-[#D5CFC7]/85 leading-relaxed">
              Every weekend trip, college outing, and shared apartment eventually hits the same
              wall: receipts scattered across gallery screenshots, partial UPI transfers buried in
              WhatsApp chats, and one person stuck playing accountant at 1 AM.
            </p>
            <p className="text-sm sm:text-base text-[#9E978F] leading-relaxed">
              Existing split tools often felt either too bloated with ads and paywalls or too loose
              with rounding. Split Settle was engineered as a clean, private ledger—combining
              accounting-grade integer arithmetic with a focused dark interface that stays out of
              your way.
            </p>
          </ScrollReveal>

          {/* Before vs After Ledger Comparison Card */}
          <ScrollReveal variant="scale" delay={120} duration={860} className="lg:col-span-6">
            <div className="relative rounded-3xl border border-[#D4AF37]/25 bg-gradient-to-b from-[#211A1B]/95 via-[#1B1718]/95 to-[#141212] p-6 sm:p-8 space-y-6 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)]">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />

              <div className="space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#E85D75]">
                  The Old Way
                </p>
                <div className="space-y-2 text-xs sm:text-sm text-[#9E978F]">
                  <p className="rounded-xl bg-[#141212]/90 border border-[#2C2425] px-4 py-3">
                    &ldquo;Wait, did you include the cab from the station in that total?&rdquo;
                  </p>
                  <p className="rounded-xl bg-[#141212]/90 border border-[#2C2425] px-4 py-3">
                    Four people sending six overlapping UPI transfers back and forth.
                  </p>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-[#3A3032] to-transparent" />

              <div className="space-y-3">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D4AF37]">
                  The Split Settle Way
                </p>
                <div className="space-y-2 text-xs sm:text-sm text-[#F2F1ED]">
                  <div className="rounded-xl bg-[#710014]/25 border border-[#D4AF37]/35 px-4 py-3 flex items-center justify-between gap-3">
                    <span>Every receipt logged once with Equal or Exact splits</span>
                    <span className="text-[#D4AF37] font-bold shrink-0">✓</span>
                  </div>
                  <div className="rounded-xl bg-[#710014]/25 border border-[#D4AF37]/35 px-4 py-3 flex items-center justify-between gap-3">
                    <span>Net balances simplified into minimum direct settlements</span>
                    <span className="text-[#D4AF37] font-bold shrink-0">✓</span>
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* 4-Metric Craft Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {LEDGER_PILLARS.map((item, idx) => (
            <ScrollReveal
              key={item.label}
              variant="up"
              delay={idx * 90}
              className="rounded-2xl border border-[#2E292A] bg-[#1D1A1B]/85 p-5 sm:p-6 space-y-1.5"
            >
              <p className="text-2xl sm:text-3xl font-black tracking-tight text-[#D4AF37]">
                {item.value}
              </p>
              <p className="text-sm font-bold text-[#F2F1ED]">{item.label}</p>
              <p className="text-xs text-[#8E8880]">{item.sub}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* SECTION 2: CORE PRINCIPLES */}
      <section className="border-y border-[#262021] bg-[#141212]/60">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-36 space-y-14">
          <ScrollReveal variant="up" className="max-w-3xl space-y-4">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF37]">
              02 // Design Philosophy
            </p>
            <BlueprintTitle
              as="h2"
              className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]"
              segments={[
                { text: "Three rules behind ", tone: "pearl" },
                { text: "every ledger screen.", tone: "gold", italic: true, serif: true },
              ]}
            />
            <p className="text-base text-[#9E978F] leading-relaxed">
              Every screen, modal, and calculation follows three non-negotiable standards so the app
              stays calm even when group trips get chaotic.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PRINCIPLES.map((item, idx) => (
              <ScrollReveal
                key={item.title}
                variant="up"
                delay={idx * 130}
                className="rounded-3xl border border-[#2E292A] hover:border-[#D4AF37]/40 bg-[#1D1A1B]/95 p-7 sm:p-8 space-y-4 transition-colors"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#710014]/50 border border-[#D4AF37]/35 font-mono text-xs font-bold text-[#E5C66B]">
                  {item.num}
                </span>
                <h3 className="text-xl font-bold text-[#D4AF37]">{item.title}</h3>
                <p className="text-sm text-[#9E978F] leading-relaxed">{item.desc}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: UNDER THE HOOD / ENGINEERING ARCHITECTURE */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-36 space-y-14">
        <ScrollReveal
          variant="up"
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF37]">
              03 // Under The Hood
            </p>
            <BlueprintTitle
              as="h2"
              className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]"
              segments={[
                { text: "Full-stack craft, ", tone: "pearl" },
                { text: "built for integrity.", tone: "gold", italic: true, serif: true },
              ]}
            />
          </div>
          <TransitionLink
            to="/features"
            className="font-mono text-xs uppercase tracking-[0.18em] text-[#D4AF37] hover:text-[#E5C66B] transition shrink-0"
          >
            Explore all features →
          </TransitionLink>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ARCHITECTURE_STACK.map((item, idx) => (
            <ScrollReveal
              key={item.layer}
              variant="up"
              delay={(idx % 2) * 120}
              className="h-full"
            >
              <div className="h-full rounded-3xl border border-[#2E292A] hover:border-[#D4AF37]/45 bg-[#1D1A1B]/90 p-7 space-y-3.5 transition-all hover:-translate-y-0.5 shadow-lg shadow-black/40">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] px-3 py-1 rounded-full bg-[#710014]/45 border border-[#D4AF37]/30 text-[#E5C66B]">
                    {item.layer}
                  </span>
                  <span className="font-mono text-xs text-[#8E8880]">0{idx + 1}</span>
                </div>
                <h3 className="text-xl font-bold text-[#F2F1ED]">{item.tech}</h3>
                <p className="text-sm text-[#9E978F] leading-relaxed">{item.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* SECTION 4: INTERACTIVE FAQ ACCORDION */}
      <section className="border-y border-[#262021] bg-[#141212]/60">
        <div className="max-w-4xl mx-auto px-5 sm:px-8 py-24 sm:py-32 space-y-12">
          <ScrollReveal variant="up" className="space-y-3">
            <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF37]">
              04 // Common Questions
            </p>
            <BlueprintTitle
              as="h2"
              className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]"
              segments={[
                { text: "How the ledger ", tone: "pearl" },
                { text: "actually works.", tone: "gold", italic: true, serif: true },
              ]}
            />
          </ScrollReveal>

          <div className="space-y-3.5">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <ScrollReveal key={item.q} variant="up" delay={idx * 80}>
                  <div
                    className={`rounded-2xl border transition-colors ${
                      isOpen
                        ? "border-[#D4AF37]/45 bg-[#1E191A]"
                        : "border-[#2E292A] bg-[#1A1718]/80 hover:border-[#3E3537]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <span className="text-sm sm:text-base font-bold text-[#F2F1ED]">
                        {item.q}
                      </span>
                      <span
                        className={`shrink-0 h-7 w-7 rounded-full border flex items-center justify-center font-mono text-sm transition-transform duration-300 ${
                          isOpen
                            ? "border-[#D4AF37]/50 bg-[#710014]/50 text-[#D4AF37] rotate-45"
                            : "border-[#383032] bg-[#141212] text-[#9E978F]"
                        }`}
                      >
                        +
                      </span>
                    </button>

                    {isOpen && (
                      <div className="px-6 pb-5 pt-0 text-sm text-[#B8B1A8] leading-relaxed border-t border-[#2D2627]/70">
                        <p className="pt-4">{item.a}</p>
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: BUILDER SPOTLIGHT & CLOSING CTA */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 py-24 sm:py-32 space-y-12">
        <ScrollReveal variant="up" className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#D4AF37]">
            05 // The Builder
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#F2F1ED]">
            Designed &amp; engineered from scratch.
          </h2>
        </ScrollReveal>

        <ScrollReveal
          variant="scale"
          duration={860}
          className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/28 bg-gradient-to-br from-[#211A1B] via-[#1B1718] to-[#141212] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 shadow-2xl shadow-black/60"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/55 to-transparent" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src="/favicon.jpg"
              alt="Split Settle"
              className="h-16 w-16 rounded-full object-cover border border-[#D4AF37]/40 shadow-[0_0_26px_rgba(212,175,55,0.35)] shrink-0"
            />
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                Crafted By
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#F2F1ED]">Abhirup Kovid</h3>
              <p className="text-sm text-[#9E978F] max-w-lg leading-relaxed">
                Full-stack engineered with React, Node.js, Express, and PostgreSQL—focused on clean
                architecture, exact accounting logic, and a crisp dark-mode experience.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://github.com/Abhirup-Kovid"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full bg-[#262122] hover:bg-[#322B2D] border border-[#383032] text-xs font-semibold text-[#F2F1ED] transition"
            >
              GitHub ↗
            </a>
            <a
              href="https://www.linkedin.com/in/abhirup-kovid-686b2830b"
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-full bg-[#710014] hover:bg-[#8F001A] border border-[#D4AF37]/35 text-xs font-semibold text-[#F2F1ED] transition"
            >
              LinkedIn ↗
            </a>
          </div>
        </ScrollReveal>

        {/* Closing Crimson-Gold CTA Banner */}
        <ScrollReveal
          variant="scale"
          duration={860}
          className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#710014]/65 via-[#221719] to-[#1A1718] px-6 py-14 sm:p-16 text-center space-y-6 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.9)]"
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/55 to-transparent" />
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-[#E5C66B]">
            Try Split Settle
          </p>
          <BlueprintTitle
            as="h2"
            className="text-3xl sm:text-5xl font-black tracking-tight max-w-2xl mx-auto leading-[1.08]"
            segments={[
              { text: "Start your next group ", tone: "pearl" },
              { text: "in 30 seconds.", tone: "gold", italic: true, serif: true },
            ]}
          />
          <p className="text-sm sm:text-base text-[#D5CFC7]/90 max-w-xl mx-auto">
            Create a group, log your first shared receipt, and let the simplifier handle the math.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <TransitionLink
              to={user ? "/dashboard" : "/register"}
              className="px-7 py-3.5 rounded-full bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-sm font-bold shadow-lg shadow-black/50 transition"
            >
              {user ? "Return to Dashboard →" : "Start Your First Group →"}
            </TransitionLink>
            <TransitionLink
              to="/features"
              className="px-7 py-3.5 rounded-full bg-[#161616]/75 hover:bg-[#161616] border border-[#D4AF37]/35 text-sm font-semibold text-[#F2F1ED] transition"
            >
              Inspect Features
            </TransitionLink>
          </div>
        </ScrollReveal>
      </section>
    </PublicLayout>
  );
}