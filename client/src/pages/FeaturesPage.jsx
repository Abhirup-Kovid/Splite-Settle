import { useAuth } from "../context/AuthContext";
import { TransitionLink } from "../context/TransitionContext";
import PublicLayout from "../components/PublicLayout";
import BlueprintTitle from "../components/BlueprintTitle";
import HeroParticleTitle from "../components/HeroParticleTitle";
import ScrollReveal from "../components/ScrollReveal";

const FEATURE_CARDS = [
  {
    tag: "Splitting Engine",
    title: "Equal & Exact Rupee Splits",
    desc: "Divide dinner evenly in one click, or switch to Exact mode to assign custom amounts per person with live remaining-balance validation.",
    highlight: "Auto-validates to the exact paisa",
  },
  {
    tag: "Graph Simplifier",
    title: "Minimum-Transfer Settlements",
    desc: "Instead of everyone paying everyone back separately, Split Settle nets group balances and suggests the smallest number of transfers to zero out the ledger.",
    highlight: "Cuts redundant payments automatically",
  },
  {
    tag: "Payment Tracking",
    title: "Partial Payments & UPI Notes",
    desc: "Record full or partial repayments with one-tap payment notes (Paid via UPI, Cash, Bank Transfer, Card) and an instant Undo option if anything was mistyped.",
    highlight: "Full chronological settlement history",
  },
  {
    tag: "Live Insights",
    title: "Balance Pulse & Quick Filters",
    desc: "See your creditor-vs-debtor ratio across all groups at a glance, filter by Unsettled or Settled groups, and jump between ledgers from the hover dock.",
    highlight: "Real-time net position tracking",
  },
  {
    tag: "Integer Math",
    title: "Zero Floating-Point Drift",
    desc: "Every rupee is stored and calculated in integer cents/paise on the backend—eliminating classic JavaScript rounding bugs like ₹0.01 ghosts.",
    highlight: "Ledger-grade arithmetic integrity",
  },
  {
    tag: "Access Control",
    title: "Group Roles & Safe Deletions",
    desc: "Creators and group admins control member invites, group deletions, and expense removals behind custom confirmation modals and server-verified checks.",
    highlight: "Role-scoped actions across every group",
  },
];

const USE_CASES = [
  {
    step: "01",
    title: "Weekend Trips & Vacations",
    desc: "One person books flights, another covers stays, someone else pays for fuel—settle the whole trip in two transfers on the way home.",
  },
  {
    step: "02",
    title: "Roommates & Shared Flats",
    desc: "Track rent, Wi-Fi, electricity, and groceries month after month without losing track of who paid the last utility bill.",
  },
  {
    step: "03",
    title: "Dinners, Concerts & Events",
    desc: "Use Exact mode when orders differ, log who fronted the card, and clear balances over UPI before everyone leaves the table.",
  },
];

export default function FeaturesPage() {
  const { user } = useAuth();

  return (
    <PublicLayout>
      {/* FULL-VIEWPORT PARTICLE FEATURES HERO */}
      <section className="relative min-h-[calc(100vh-74px)] flex flex-col justify-between overflow-x-clip ss-hero-texture px-5 sm:px-8 lg:px-12 pt-10 pb-10 sm:pt-14 sm:pb-12 border-b border-[#2A2324]">
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-[30rem] w-[30rem] rounded-full bg-[#710014]/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 left-1/4 h-[24rem] w-[24rem] rounded-full bg-[#D4AF37]/10 blur-3xl" />

        {/* Centered Hero Block */}
        <div className="relative z-10 max-w-5xl w-full mx-auto my-auto py-4 sm:py-8 flex flex-col items-center text-center space-y-5">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#D4AF37]/30 bg-[#1B1718]/80 px-4 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.9)]" />
            <span className="text-xs font-semibold tracking-wide text-[#E5C66B]">
              System Capabilities · 6 Core Modules
            </span>
          </div>

          <HeroParticleTitle
            text="Features."
            fontSize="clamp(3rem, 11vw, 7.5rem)"
            className="h-[240px] sm:h-[260px]"
          />

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#F2F1ED] max-w-2xl leading-tight -mt-4">
            Built like a private ledger,{" "}
            <span className="text-[#D4AF37]">engineered for exact math.</span>
          </h1>

          <p className="text-base sm:text-lg text-[#B8B1A8] leading-relaxed max-w-2xl">
            Every module in Split Settle is designed to remove friction from shared spending—from
            sub-second split validation and paise-exact arithmetic to minimal-transfer settlements.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <a
              href="#capabilities-grid"
              className="px-7 py-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-sm font-bold shadow-[0_14px_34px_-10px_rgba(212,175,55,0.55)] transition"
            >
              Inspect All 6 Modules ↓
            </a>
            <TransitionLink
              to={user ? "/dashboard" : "/register"}
              className="px-6 py-3.5 rounded-xl bg-[#1B1718] hover:bg-[#262022] border border-[#3B3234] hover:border-[#D4AF37]/45 text-sm font-semibold text-[#F2F1ED] transition"
            >
              {user ? "Open Dashboard →" : "Start a Free Ledger →"}
            </TransitionLink>
          </div>
        </div>

        {/* Bottom Architectural Proof Strip */}
        <div className="relative z-10 max-w-6xl w-full mx-auto pt-6 border-t border-[#2E2728]/80 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">
          <div className="flex items-baseline justify-between sm:justify-start sm:gap-3">
            <span className="text-sm font-bold text-[#D4AF37]">Equal &amp; Exact</span>
            <span className="text-xs text-[#8E8880]">Live paisa validation</span>
          </div>
          <div className="flex items-baseline justify-between sm:justify-center sm:gap-3">
            <span className="text-sm font-bold text-[#F2F1ED]">Min-Transfer Graph</span>
            <span className="text-xs text-[#8E8880]">Automatic debt netting</span>
          </div>
          <div className="flex items-baseline justify-between sm:justify-end sm:gap-3">
            <span className="text-sm font-bold text-[#F2F1ED]">Role-Scoped</span>
            <span className="text-xs text-[#8E8880]">Server-verified permissions</span>
          </div>
        </div>
      </section>

      {/* 6-CARD FEATURE MATRIX */}
      <section
        id="capabilities-grid"
        className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-36 space-y-14"
      >
        <ScrollReveal variant="up" className="space-y-3 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
            Core Modules
          </p>
          <BlueprintTitle
            as="h2"
            className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]"
            segments={[
              { text: "Everything required for ", tone: "pearl" },
              { text: "zero-friction splits.", tone: "gold" },
            ]}
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_CARDS.map((card, idx) => (
            <ScrollReveal
              key={card.title}
              variant="up"
              delay={(idx % 3) * 120}
              className="h-full"
            >
              <div className="group relative h-full flex flex-col justify-between rounded-3xl border border-[#2E292A] hover:border-[#D4AF37]/45 bg-[#1D1A1B]/95 p-7 space-y-6 transition-all hover:-translate-y-1 shadow-xl shadow-black/45">
                <div className="space-y-3.5">
                  <span className="inline-block font-mono text-[10px] font-semibold uppercase tracking-widest px-3 py-1 rounded-full bg-[#710014]/45 border border-[#D4AF37]/30 text-[#E5C66B]">
                    {card.tag}
                  </span>
                  <h3 className="text-xl font-bold text-[#F2F1ED] group-hover:text-[#D4AF37] transition">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#9E978F] leading-relaxed">{card.desc}</p>
                </div>

                <div className="pt-4 border-t border-[#2C2627] flex items-center gap-2 text-xs font-medium text-[#D5CFC7]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
                  <span>{card.highlight}</span>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* DEBT SIMPLIFIER VISUAL COMPARISON */}
      <section className="border-y border-[#262021] bg-[#141212]/60">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-36">
          <ScrollReveal
            variant="scale"
            duration={860}
            className="rounded-3xl border border-[#D4AF37]/28 bg-gradient-to-br from-[#710014]/45 via-[#1D1A1B] to-[#161616] p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center shadow-2xl shadow-black/60"
          >
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
                Debt Simplification
              </p>
              <BlueprintTitle
                as="h2"
                className="text-3xl sm:text-4xl font-black tracking-tight leading-[1.08]"
                segments={[
                  { text: "Fewer transfers. ", tone: "pearl" },
                  { text: "Zero guesswork.", tone: "gold" },
                ]}
              />
              <p className="text-sm sm:text-base text-[#D5CFC7]/85 leading-relaxed">
                When A owes B ₹500 and B owes C ₹500, there is no reason to make two bank transfers.
                Split Settle computes net positions across the entire group and routes A directly to
                C in one settlement.
              </p>
              <TransitionLink
                to={user ? "/dashboard" : "/register"}
                className="inline-block px-6 py-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C66B] text-[#161616] text-xs sm:text-sm font-bold transition"
              >
                Try It on Your Next Group →
              </TransitionLink>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[#141212]/90 border border-[#352C2E] p-5 space-y-3">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#E85D75]">
                  Without Simplifier (3)
                </p>
                <div className="space-y-2 text-xs text-[#9E978F]">
                  <p className="rounded-lg bg-[#1D1A1B] px-3.5 py-2.5">A → B · ₹500</p>
                  <p className="rounded-lg bg-[#1D1A1B] px-3.5 py-2.5">B → C · ₹500</p>
                  <p className="rounded-lg bg-[#1D1A1B] px-3.5 py-2.5">D → B · ₹300</p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#141212]/90 border border-[#D4AF37]/45 p-5 space-y-3 shadow-[0_0_28px_-10px_rgba(212,175,55,0.4)]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#D4AF37]">
                  With Split Settle (2)
                </p>
                <div className="space-y-2 text-xs text-[#F2F1ED] font-medium">
                  <p className="rounded-lg bg-[#710014]/35 border border-[#D4AF37]/30 px-3.5 py-2.5">
                    A → C · <span className="text-[#D4AF37]">₹500</span>
                  </p>
                  <p className="rounded-lg bg-[#710014]/35 border border-[#D4AF37]/30 px-3.5 py-2.5">
                    D → B · <span className="text-[#D4AF37]">₹300</span>
                  </p>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* BUILT FOR EVERY SHARED OCCASION */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-24 sm:py-32 space-y-12">
        <ScrollReveal variant="up" className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#D4AF37]">
            Real-World Scenarios
          </p>
          <h2 className="text-3xl sm:text-4xl font-black text-[#F2F1ED]">
            Made for every shared occasion.
          </h2>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {USE_CASES.map((u, idx) => (
            <ScrollReveal
              key={u.title}
              variant="up"
              delay={idx * 130}
              className="rounded-3xl border border-[#2E292A] hover:border-[#D4AF37]/40 bg-[#1D1A1B]/85 p-7 space-y-3 transition-colors"
            >
              <span className="font-mono text-xs text-[#8E8880]">{u.step}</span>
              <h3 className="text-lg font-bold text-[#D4AF37]">{u.title}</h3>
              <p className="text-sm text-[#9E978F] leading-relaxed">{u.desc}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}