import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PillNav from "./PillNav";
import Footer from "./Footer";

const formatINR = (cents) => `₹${(Math.abs(cents) / 100).toFixed(2)}`;

const RouterLink = ({ href, ...props }) => <Link to={href} {...props} />;

const MONO_THEMES = [
  "from-[#D4AF37]/25 to-[#710014]/20 border-[#D4AF37]/40 text-[#E5C66B]",
  "from-[#710014]/45 to-[#2A1519]/40 border-[#9B1B30]/50 text-[#F2F1ED]",
  "from-[#F2F1ED]/15 to-[#D4AF37]/10 border-[#F2F1ED]/25 text-[#F2F1ED]",
  "from-[#B8860B]/25 to-[#4A000D]/25 border-[#D4AF37]/35 text-[#E8D59E]",
];

function getMonoTheme(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return MONO_THEMES[Math.abs(hash) % MONO_THEMES.length];
}

export default function AppLayout({
  children,
  groups: passedGroups,
  activeFilter = "all",
  onFilterChange,
  onNewGroup,
}) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [fetchedGroups, setFetchedGroups] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  useEffect(() => {
    if (passedGroups) return;
    let active = true;
    api
      .get("/groups")
      .then((res) => {
        if (active) setFetchedGroups(res.data.groups || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [passedGroups, location.pathname]);

  const groups = passedGroups ?? fetchedGroups;
  const isDashboard = location.pathname === "/dashboard";
  const pendingCount = groups.filter((g) => g.net_balance_cents !== 0).length;

  const totalNetCents = useMemo(
    () => groups.reduce((acc, g) => acc + (g.net_balance_cents || 0), 0),
    [groups]
  );

  const initials = (user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navItems = useMemo(
    () => [
      {
        label: "Overview",
        href: "/dashboard",
        filterKey: "all",
        icon: (
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
          </svg>
        ),
      },
      {
        label: pendingCount > 0 ? `Unsettled (${pendingCount})` : "Unsettled",
        href: "/dashboard#pending",
        filterKey: "pending",
        icon: (
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      },
      {
        label: "Settled Up",
        href: "/dashboard#settled",
        filterKey: "settled",
        icon: (
          <svg fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      },
      {
        label: "New Group",
        href: "/dashboard#new-group",
        action: "create",
        icon: (
          <svg fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        ),
      },
    ],
    [pendingCount]
  );

  const activeHref = isDashboard
    ? activeFilter === "pending"
      ? "/dashboard#pending"
      : activeFilter === "settled"
      ? "/dashboard#settled"
      : "/dashboard"
    : "";

  const handleNavAction = (item, event) => {
    if (event) event.preventDefault();
    setDrawerOpen(false);
    if (item.action === "create") {
      if (isDashboard && onNewGroup) {
        onNewGroup();
      } else {
        navigate("/dashboard", { state: { openCreate: true } });
      }
      return;
    }
    if (item.filterKey) {
      if (isDashboard && onFilterChange) {
        onFilterChange(item.filterKey);
      } else {
        navigate("/dashboard", { state: { filter: item.filterKey } });
      }
    }
  };

  const handleCreateShortcut = () => {
    setDrawerOpen(false);
    setSidebarExpanded(false);
    if (isDashboard && onNewGroup) {
      onNewGroup();
    } else {
      navigate("/dashboard", { state: { openCreate: true } });
    }
  };

  return (
    <div className="min-h-screen bg-[#161616] text-[#F2F1ED] flex flex-col">
      {/* FULL-WIDTH COMMANDING STICKY TOP NAVBAR */}
      <header className="sticky top-0 z-30 border-b border-[#D4AF37]/15 bg-[#161616]/85 backdrop-blur-xl shadow-[0_14px_40px_-16px_rgba(0,0,0,0.95)]">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-4">
          {/* LEFT: Mobile Menu Trigger + Brand Lockup */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#2E292A] bg-[#1E1B1C]/85 text-[#F2F1ED] hover:text-[#D4AF37] cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>

            <Link
              to="/dashboard"
              onClick={() => isDashboard && onFilterChange?.("all")}
              className="flex items-center gap-2.5 group"
            >
              <img
                src="/favicon.jpg"
                alt="Split Settle"
                className="h-9 w-9 rounded-full object-cover shadow-[0_0_18px_rgba(212,175,55,0.28)] group-hover:rotate-12 group-hover:scale-105 transition-transform duration-300"
              />
              <div className="hidden sm:block">
                <span className="block text-base font-extrabold tracking-tight text-[#F2F1ED] leading-none">
                  Split <span className="text-[#D4AF37]">Settle</span>
                </span>
                <span className="block text-[10px] tracking-wider uppercase text-[#8E8880] mt-0.5">
                  Expense Ledger
                </span>
              </div>
            </Link>
          </div>

          {/* CENTER: Prominent React Bits PillNav */}
          <div className="hidden md:flex flex-1 min-w-0 justify-center">
            <PillNav
              items={navItems}
              activeHref={activeHref}
              onItemClick={(item, _idx, e) => handleNavAction(item, e)}
              linkComponent={RouterLink}
              theme="dark"
              layout="joined"
              size="md"
              surface="glass"
              itemStyle="pill"
              hoverEffect="fill"
              indicator="pill"
              bounce={0.35}
              stretch={0.5}
              collapse="auto"
            />
          </div>

          {/* RIGHT: User Account Capsule + Log Out */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-2.5 pl-1.5 pr-2 py-1.5 rounded-full border border-[#2E292A] bg-[#1D1A1B]/85 backdrop-blur-md">
              <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[#710014]/70 to-[#D4AF37]/25 border border-[#D4AF37]/45 flex items-center justify-center text-[11px] font-bold text-[#F2F1ED]">
                {initials}
              </div>
              <span className="hidden sm:block text-xs font-semibold text-[#F2F1ED] max-w-[110px] truncate pr-1">
                {user?.name}
              </span>
              <button
                type="button"
                onClick={logout}
                title="Log Out"
                className="h-7 w-7 rounded-full flex items-center justify-center text-[#9E978F] hover:text-[#E85D75] hover:bg-[#710014]/35 transition cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE SLIDE-OUT DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />
          <div className="relative z-10 w-72 max-w-[84vw] h-full bg-[#1A1718]/95 backdrop-blur-xl border-r border-[#2E292A] flex flex-col">
            <div className="px-5 py-4 border-b border-[#2E292A] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src="/favicon.jpg"
                  alt="Split Settle"
                  className="h-7 w-7 rounded-full object-cover"
                />
                <span className="text-base font-bold text-[#F2F1ED]">
                  Split <span className="text-[#D4AF37]">Settle</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="text-[#9E978F] hover:text-[#F2F1ED] p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 border-b border-[#2E292A] space-y-1 md:hidden">
              {navItems.map((item) => {
                const isActive = item.href === activeHref;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={(e) => handleNavAction(item, e)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                      isActive
                        ? "bg-[#D4AF37] text-[#161616] font-semibold"
                        : "text-[#D5CFC7] hover:bg-[#262122]"
                    }`}
                  >
                    <span className="w-4 h-4 shrink-0">{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-3 flex-1 overflow-y-auto space-y-2">
              <div className="flex items-center justify-between px-2">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8E8880]">
                  Your Groups ({groups.length})
                </p>
                <button
                  type="button"
                  onClick={handleCreateShortcut}
                  className="text-xs font-semibold text-[#D4AF37] cursor-pointer"
                >
                  + New
                </button>
              </div>
              <ul className="space-y-1">
                {groups.map((g) => {
                  const isCurrent = location.pathname === `/groups/${g.id}`;
                  return (
                    <li key={g.id}>
                      <Link
                        to={`/groups/${g.id}`}
                        onClick={() => setDrawerOpen(false)}
                        className={`flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-sm transition ${
                          isCurrent
                            ? "bg-[#710014]/35 border border-[#D4AF37]/35 text-[#F2F1ED] font-medium"
                            : "text-[#D5CFC7] hover:bg-[#262122]"
                        }`}
                      >
                        <span className="truncate">{g.name}</span>
                        {g.net_balance_cents !== 0 && (
                          <span
                            className={`text-xs font-semibold shrink-0 ${
                              g.net_balance_cents > 0 ? "text-[#D4AF37]" : "text-[#E85D75]"
                            }`}
                          >
                            {g.net_balance_cents > 0 ? "+" : "-"}
                            {formatINR(g.net_balance_cents)}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* WORKSPACE BODY: PUSH-LAYOUT HOVER DOCK + COMPRESSIBLE MAIN COLUMN */}
      <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
        <aside
          onMouseEnter={() => setSidebarExpanded(true)}
          onMouseLeave={() => setSidebarExpanded(false)}
          onFocus={() => setSidebarExpanded(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setSidebarExpanded(false);
            }
          }}
          aria-label="Groups quick navigation"
          className={`hidden lg:flex flex-col shrink-0 sticky top-[90px] h-[calc(100vh-106px)] ml-4 my-4 rounded-2xl border backdrop-blur-xl transition-[width,background-color,border-color,box-shadow] duration-300 ease-out overflow-hidden ${
            sidebarExpanded
              ? "w-64 border-[#D4AF37]/35 bg-[#1D191A]/90 shadow-[0_24px_54px_-14px_rgba(0,0,0,0.9),0_0_28px_-10px_rgba(113,0,20,0.45),inset_0_1px_0_rgba(242,241,237,0.08)]"
              : "w-[74px] border-[#2C2627] bg-[#1A1718]/75 shadow-[0_18px_40px_-20px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(242,241,237,0.05)]"
          }`}
        >
          {/* Dock Header */}
          <div className="px-2.5 py-3 border-b border-[#2C2627]">
            <div className="flex items-center gap-3 px-1.5">
              <button
                type="button"
                onClick={handleCreateShortcut}
                title="Create new group"
                className="h-10 w-10 shrink-0 rounded-xl bg-[#710014]/50 hover:bg-[#710014]/80 border border-[#D4AF37]/40 text-[#E5C66B] flex items-center justify-center text-lg font-bold transition hover:scale-105 cursor-pointer"
              >
                +
              </button>

              <div
                className={`flex items-center justify-between flex-1 min-w-0 whitespace-nowrap transition-all duration-200 ${
                  sidebarExpanded
                    ? "opacity-100 translate-x-0 delay-75"
                    : "opacity-0 -translate-x-2 pointer-events-none"
                }`}
              >
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#F2F1ED] leading-none">
                    Groups
                  </p>
                  <p className="text-[11px] text-[#8E8880] mt-1">
                    {groups.length} {groups.length === 1 ? "group" : "groups"}
                  </p>
                </div>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#262122] text-[#D4AF37] border border-[#D4AF37]/25">
                  {groups.length}
                </span>
              </div>
            </div>
          </div>

          {/* Groups List */}
          <div className="px-2.5 py-2.5 flex-1 overflow-y-auto overflow-x-hidden">
            {groups.length === 0 ? (
              <div
                className={`rounded-xl border border-dashed border-[#332C2D] p-4 text-center space-y-2 mt-2 whitespace-nowrap transition-opacity duration-200 ${
                  sidebarExpanded ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              >
                <p className="text-xs text-[#8E8880]">No groups yet</p>
                <button
                  type="button"
                  onClick={handleCreateShortcut}
                  className="text-xs font-semibold text-[#D4AF37] hover:text-[#E5C66B] cursor-pointer"
                >
                  + Start one
                </button>
              </div>
            ) : (
              <ul className="space-y-1.5">
                {groups.map((g) => {
                  const isCurrent = location.pathname === `/groups/${g.id}`;
                  const dotClass =
                    g.net_balance_cents > 0
                      ? "bg-[#D4AF37] shadow-[0_0_8px_rgba(212,175,55,0.9)]"
                      : g.net_balance_cents < 0
                      ? "bg-[#E85D75] shadow-[0_0_8px_rgba(232,93,117,0.85)]"
                      : "bg-[#6E6860]";

                  return (
                    <li key={g.id}>
                      <Link
                        to={`/groups/${g.id}`}
                        onClick={() => setSidebarExpanded(false)}
                        className={`group flex items-center gap-3 p-1.5 rounded-xl transition-all border ${
                          isCurrent
                            ? "bg-[#710014]/35 border-[#D4AF37]/40 text-[#F2F1ED] shadow-[0_0_18px_-8px_rgba(212,175,55,0.45)]"
                            : "border-transparent text-[#D5CFC7] hover:bg-[#262122]/80 hover:text-[#F2F1ED]"
                        }`}
                      >
                        <div
                          className={`relative h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br border flex items-center justify-center text-xs font-bold transition-transform group-hover:scale-105 ${
                            isCurrent
                              ? "from-[#D4AF37]/30 to-[#710014]/40 border-[#D4AF37]/70 text-[#F2F1ED]"
                              : getMonoTheme(g.name)
                          }`}
                        >
                          {g.name.slice(0, 2).toUpperCase()}
                          <span
                            className={`absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-[#161616] ${dotClass}`}
                          />
                        </div>

                        <div
                          className={`flex items-center justify-between gap-2 flex-1 min-w-0 pr-1.5 whitespace-nowrap transition-all duration-200 ${
                            sidebarExpanded
                              ? "opacity-100 translate-x-0 delay-75"
                              : "opacity-0 -translate-x-2 pointer-events-none"
                          }`}
                        >
                          <span className="text-sm font-medium truncate">{g.name}</span>
                          {g.net_balance_cents !== 0 ? (
                            <span
                              className={`text-[11px] shrink-0 font-semibold ${
                                g.net_balance_cents > 0 ? "text-[#D4AF37]" : "text-[#E85D75]"
                              }`}
                            >
                              {g.net_balance_cents > 0 ? "+" : "-"}
                              {formatINR(g.net_balance_cents)}
                            </span>
                          ) : (
                            <span className="text-[10px] text-[#8E8880] shrink-0">✓</span>
                          )}
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Dock Footer */}
          <div className="px-2.5 py-3 border-t border-[#2C2627] bg-[#141212]/70">
            <div className="flex items-center gap-3 px-1.5">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-[#1D1A1B] border border-[#2E292A] flex items-center justify-center">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    totalNetCents > 0
                      ? "bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.95)]"
                      : totalNetCents < 0
                      ? "bg-[#E85D75] shadow-[0_0_10px_rgba(232,93,117,0.95)]"
                      : "bg-[#6E6860]"
                  }`}
                />
              </div>

              <div
                className={`flex items-center justify-between flex-1 min-w-0 pr-1 whitespace-nowrap transition-all duration-200 ${
                  sidebarExpanded
                    ? "opacity-100 translate-x-0 delay-75"
                    : "opacity-0 -translate-x-2 pointer-events-none"
                }`}
              >
                <span className="text-[11px] uppercase tracking-wider text-[#9E978F] font-medium">
                  Net Total
                </span>
                <span
                  className={`text-xs font-bold ${
                    totalNetCents > 0
                      ? "text-[#D4AF37]"
                      : totalNetCents < 0
                      ? "text-[#E85D75]"
                      : "text-[#9E978F]"
                  }`}
                >
                  {totalNetCents > 0 ? "+" : totalNetCents < 0 ? "-" : ""}
                  {formatINR(totalNetCents)}
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Page Content + Common Footer */}
        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 px-5 sm:px-8 py-6 max-w-6xl w-full mx-auto">
            {children}
          </main>
          <Footer />
        </div>
      </div>
    </div>
  );
}