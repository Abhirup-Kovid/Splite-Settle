import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import AppLayout from "../components/AppLayout";
import ShatterIntro from "../components/ShatterIntro";
import BlueprintTitle from "../components/BlueprintTitle";

const formatINR = (cents) => `₹${(Math.abs(cents) / 100).toFixed(2)}`;

const AVATAR_THEMES = [
  "from-[#D4AF37]/25 to-[#710014]/20 border-[#D4AF37]/40 text-[#E5C66B]",
  "from-[#710014]/45 to-[#2B1519]/40 border-[#9B1B30]/50 text-[#F2F1ED]",
  "from-[#F2F1ED]/15 to-[#D4AF37]/10 border-[#F2F1ED]/25 text-[#F2F1ED]",
  "from-[#B8860B]/25 to-[#4A000D]/25 border-[#D4AF37]/35 text-[#E8D59E]",
];

function getGroupTheme(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_THEMES[Math.abs(hash) % AVATAR_THEMES.length];
}

function getGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [greetingTime, setGreetingTime] = useState(() => new Date());
  const [groups, setGroups] = useState([]);
  const [summary, setSummary] = useState({
    total_owed_to_you_cents: 0,
    total_you_owe_cents: 0,
    overall_net_cents: 0,
  });
  const [loading, setLoading] = useState(true);

  const [activeFilter, setActiveFilter] = useState(location.state?.filter || "all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(Boolean(location.state?.openCreate));
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  // Custom Delete Modal & Toast state
  const [deleteTarget, setDeleteTarget] = useState(null); // { id, name }
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null); // { type: "success" | "error", text: string }

  const [showIntro, setShowIntro] = useState(
    () =>
      Boolean(location.state?.showIntro) ||
      sessionStorage.getItem("ss_pending_intro") === "1"
  );

  const showToast = (type, text) => setToast({ type, text });

  useEffect(() => {
    if (location.state?.showIntro) {
      setShowIntro(true);
    }
  }, [location.state?.showIntro]);

  useEffect(() => {
    const syncGreeting = () => setGreetingTime(new Date());
    syncGreeting();

    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        syncGreeting();
      }
    };

    const interval = setInterval(syncGreeting, 60_000);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape" && !deleting) {
        setDeleteTarget(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleting]);

  const handleIntroComplete = () => {
    sessionStorage.removeItem("ss_pending_intro");
    setShowIntro(false);
    navigate(location.pathname, { replace: true, state: {} });
  };

  useEffect(() => {
    if (location.state?.filter) {
      setActiveFilter(location.state.filter);
    }
    if (location.state?.openCreate) {
      setShowCreateForm(true);
    }
  }, [location.state]);

  const fetchGroups = async () => {
    try {
      const res = await api.get("/groups");
      setGroups(res.data.groups || []);
      if (res.data.summary) {
        setSummary(res.data.summary);
      }
      if ((res.data.groups || []).length === 0) {
        setShowCreateForm(true);
      }
    } catch (err) {
      console.error("Failed to fetch groups:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError("");
    setCreating(true);
    try {
      await api.post("/groups", { name, description });
      const createdName = name.trim();
      setName("");
      setDescription("");
      setShowCreateForm(false);
      setActiveFilter("all");
      await fetchGroups();
      showToast("success", `Created "${createdName}"`);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create group");
    } finally {
      setCreating(false);
    }
  };

  const openDeleteModal = (e, groupId, groupName) => {
    e.preventDefault();
    e.stopPropagation();
    setDeleteTarget({ id: groupId, name: groupName });
  };

  const handleConfirmDeleteGroup = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/groups/${deleteTarget.id}`);
      const removedName = deleteTarget.name;
      setDeleteTarget(null);
      await fetchGroups();
      showToast("success", `Deleted "${removedName}"`);
    } catch (err) {
      showToast("error", err.response?.data?.error || "Failed to delete group");
    } finally {
      setDeleting(false);
    }
  };

  const filteredGroups = useMemo(() => {
    return groups.filter((g) => {
      const matchesSearch =
        g.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
        (g.description || "").toLowerCase().includes(searchQuery.trim().toLowerCase());

      if (!matchesSearch) return false;
      if (activeFilter === "pending") return g.net_balance_cents !== 0;
      if (activeFilter === "settled") return g.net_balance_cents === 0;
      return true;
    });
  }, [groups, searchQuery, activeFilter]);

  const totalVolume = summary.total_owed_to_you_cents + summary.total_you_owe_cents;
  const owedRatio =
    totalVolume > 0 ? Math.round((summary.total_owed_to_you_cents / totalVolume) * 100) : 100;

  const hasMultiMemberGroup = groups.some((g) => g.member_count > 1);
  const hasActivity = totalVolume > 0;
  const isAllSettled =
    groups.length > 0 && summary.total_you_owe_cents === 0 && summary.total_owed_to_you_cents === 0;

  const moodMessage =
    summary.overall_net_cents > 0
      ? `You're ahead by ${formatINR(summary.overall_net_cents)} across your groups — looking good!`
      : summary.overall_net_cents < 0
      ? `You have ${formatINR(summary.overall_net_cents)} to settle up — jump into a group to clear it.`
      : groups.length > 0
      ? "Every single balance is squared away. Zero pending debts!"
      : "Create your first group to start splitting bills effortlessly.";

  const firstGroupId = groups[0]?.id;

  // Block Dashboard UI from mounting until ShatterIntro finishes
  if (showIntro) {
    return (
      <div className="fixed inset-0 z-[9998] bg-[#161616]">
        <ShatterIntro onComplete={handleIntroComplete} />
      </div>
    );
  }

  return (
    <>
      <AppLayout
        groups={groups}
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        onNewGroup={() => {
          setShowCreateForm(true);
          setError("");
        }}
      >
        <div className="space-y-7">
          {/* Crimson & Gold Greeting Hero Banner */}
          <section className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-gradient-to-br from-[#710014]/55 via-[#1F1A1B] to-[#1A1818] p-6 sm:p-7 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)]">
            <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-[#D4AF37]/12 blur-3xl" />
            <div className="pointer-events-none absolute left-1/3 -bottom-16 h-44 w-44 rounded-full bg-[#710014]/35 blur-3xl" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/45 to-transparent" />

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#161616]/70 border border-[#D4AF37]/30 text-[#E5C66B] text-xs font-medium mb-3">
                  <span
                    className={`h-2 w-2 rounded-full animate-pulse ${
                      summary.overall_net_cents >= 0 ? "bg-[#D4AF37]" : "bg-[#E85D75]"
                    }`}
                  />
                  {summary.overall_net_cents >= 0 ? "Standing strong" : "Repayments pending"}
                </div>
                <BlueprintTitle
                  as="h2"
                  className="text-2xl sm:text-3xl font-bold tracking-tight"
                  segments={[
                    { text: `${getGreeting(greetingTime)}, `, tone: "pearl" },
                    { text: user?.name || "", tone: "gold" },
                  ]}
                />
                <p className="text-sm text-[#D5CFC7]/90 mt-1.5 max-w-xl">{moodMessage}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {firstGroupId && (
                  <Link
                    to={`/groups/${firstGroupId}`}
                    className="px-4 py-2.5 rounded-xl bg-[#1A1718]/85 hover:bg-[#262122] border border-[#383032] text-sm font-medium text-[#F2F1ED] transition"
                  >
                    Open Latest Group →
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateForm((prev) => !prev);
                    setError("");
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#710014] hover:bg-[#8F001A] border border-[#D4AF37]/35 text-sm font-semibold text-[#F2F1ED] shadow-lg shadow-black/50 transition cursor-pointer"
                >
                  {showCreateForm ? "Close Form" : "+ New Group"}
                </button>
              </div>
            </div>
          </section>

          {/* 3-Card Financial Summary Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="group bg-[#1D1A1B]/90 border border-[#2E292A] hover:border-[#D4AF37]/45 rounded-2xl p-5 transition">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-[#9E978F] font-semibold">
                  You&apos;re Owed
                </p>
                <div className="h-9 w-9 rounded-xl bg-[#D4AF37]/12 border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37]">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 4.5l-15 15m0 0h11.25m-11.25 0V8.25" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-[#D4AF37] mt-3 tracking-tight">
                {formatINR(summary.total_owed_to_you_cents)}
              </p>
              <p className="text-xs text-[#8E8880] mt-1.5">Incoming across active groups</p>
            </div>

            <div className="group bg-[#1D1A1B]/90 border border-[#2E292A] hover:border-[#9B1B30]/60 rounded-2xl p-5 transition">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-[#9E978F] font-semibold">
                  You Owe
                </p>
                <div className="h-9 w-9 rounded-xl bg-[#710014]/35 border border-[#9B1B30]/45 flex items-center justify-center text-[#E85D75]">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 19.5l15-15m0 0H8.25m11.25 0v11.25" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-[#E85D75] mt-3 tracking-tight">
                {formatINR(summary.total_you_owe_cents)}
              </p>
              <p className="text-xs text-[#8E8880] mt-1.5">
                {summary.total_you_owe_cents === 0 ? "Nothing owed right now" : "Pending repayments"}
              </p>
            </div>

            <div className="group bg-[#1D1A1B]/90 border border-[#2E292A] hover:border-[#F2F1ED]/30 rounded-2xl p-5 transition">
              <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-[#9E978F] font-semibold">
                  Overall Net
                </p>
                <div className="h-9 w-9 rounded-xl bg-[#F2F1ED]/10 border border-[#F2F1ED]/20 flex items-center justify-center text-[#F2F1ED]">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v17.25m0 0c-1.472 0-2.882.265-4.185.75M12 20.25c1.472 0 2.882.265 4.185.75M18.75 4.97A48.416 48.416 0 0012 4.5c-2.291 0-4.545.16-6.75.47m13.5 0c1.01.143 2.01.317 3 .52m-3-.52l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.988 5.988 0 01-2.031.352 5.988 5.988 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L18.75 4.971zm-16.5.52c.99-.203 1.99-.377 3-.52m0 0l2.62 10.726c.122.499-.106 1.028-.589 1.202a5.989 5.989 0 01-2.031.352 5.989 5.989 0 01-2.031-.352c-.483-.174-.711-.703-.59-1.202L5.25 4.971z" />
                  </svg>
                </div>
              </div>
              <p
                className={`text-3xl font-bold mt-3 tracking-tight ${
                  summary.overall_net_cents > 0
                    ? "text-[#D4AF37]"
                    : summary.overall_net_cents < 0
                    ? "text-[#E85D75]"
                    : "text-[#F2F1ED]"
                }`}
              >
                {summary.overall_net_cents > 0 ? "+" : summary.overall_net_cents < 0 ? "-" : ""}
                {formatINR(summary.overall_net_cents)}
              </p>
              <p className="text-xs text-[#8E8880] mt-1.5">
                {summary.overall_net_cents > 0
                  ? "Net creditor position"
                  : summary.overall_net_cents < 0
                  ? "Net debtor position"
                  : "Perfectly balanced"}
              </p>
            </div>
          </section>

          {/* Collapsible Create Group Form */}
          {showCreateForm && (
            <form
              onSubmit={handleCreateGroup}
              className="bg-[#1D1A1B] border border-[#D4AF37]/35 rounded-2xl p-5 space-y-4 shadow-xl shadow-black/45"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#D4AF37] uppercase tracking-wider">
                  Create a New Group
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-xs text-[#9E978F] hover:text-[#F2F1ED] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Group name (e.g., Goa Trip, Flat 402, Weekend Hangout)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37]"
                  required
                />
                <input
                  type="text"
                  placeholder="Short description (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#E5C66B] disabled:opacity-50 font-bold rounded-xl text-sm text-[#161616] cursor-pointer transition"
                >
                  {creating ? "Creating..." : "Create Group"}
                </button>
              </div>
            </form>
          )}

          {error && (
            <p className="text-sm text-[#F2B8C2] bg-[#710014]/35 border border-[#9B1B30]/60 rounded-xl px-4 py-2.5">
              {error}
            </p>
          )}

          {/* Main 2-Column Content Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
            {/* Left 2 Columns: Groups Directory */}
            <section className="xl:col-span-2 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-lg font-semibold text-[#F2F1ED] mr-2">
                    Your Groups <span className="text-[#8E8880] font-normal">({filteredGroups.length})</span>
                  </h3>
                  {[
                    { key: "all", label: "All" },
                    { key: "pending", label: "Unsettled" },
                    { key: "settled", label: "Settled" },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveFilter(tab.key)}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                        activeFilter === tab.key
                          ? "bg-[#710014]/55 text-[#E5C66B] border border-[#D4AF37]/40"
                          : "bg-[#1D1A1B] text-[#9E978F] border border-[#2E292A] hover:text-[#F2F1ED]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative w-full sm:w-52">
                  <svg
                    className="w-4 h-4 text-[#8E8880] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
                  </svg>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search groups..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#1D1A1B] border border-[#2E292A] text-xs text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37]/60"
                  />
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-36 rounded-2xl bg-[#1D1A1B]/60 border border-[#2E292A] animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredGroups.length === 0 ? (
                <div className="bg-[#1D1A1B]/70 border border-dashed border-[#332C2D] rounded-2xl p-10 text-center">
                  <p className="text-[#F2F1ED] font-medium">
                    {groups.length === 0 ? "No groups yet" : "No groups match this filter"}
                  </p>
                  <p className="text-xs text-[#8E8880] mt-1">
                    {groups.length === 0
                      ? "Create your first group above to start tracking shared expenses."
                      : "Try clearing your search or switching back to All groups."}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredGroups.map((group) => {
                    const theme = getGroupTheme(group.name);
                    const mono = group.name.slice(0, 2).toUpperCase();

                    return (
                      <Link
                        key={group.id}
                        to={`/groups/${group.id}`}
                        className="group relative flex flex-col justify-between bg-[#1D1A1B]/90 border border-[#2E292A] hover:border-[#D4AF37]/50 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/50 rounded-2xl p-5 transition-all"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`h-11 w-11 rounded-xl bg-gradient-to-br border flex items-center justify-center font-bold text-sm shrink-0 ${theme}`}
                            >
                              {mono}
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-base font-semibold text-[#F2F1ED] group-hover:text-[#D4AF37] transition truncate">
                                {group.name}
                              </h4>
                              <p className="text-xs text-[#8E8880] mt-0.5 truncate">
                                {group.description ||
                                  `${group.member_count} ${
                                    group.member_count === 1 ? "member" : "members"
                                  } active`}
                              </p>
                            </div>
                          </div>

                          <span className="shrink-0 text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#262122] text-[#D4AF37] border border-[#D4AF37]/25 uppercase tracking-wider">
                            {group.role}
                          </span>
                        </div>

                        <div className="mt-5 pt-3.5 border-t border-[#2C2627] flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs">
                            <span className="px-2 py-0.5 rounded-md bg-[#262122] text-[#9E978F]">
                              {group.member_count} {group.member_count === 1 ? "member" : "members"}
                            </span>
                            {group.net_balance_cents > 0 ? (
                              <span className="font-semibold text-[#D4AF37]">
                                +{formatINR(group.net_balance_cents)}
                              </span>
                            ) : group.net_balance_cents < 0 ? (
                              <span className="font-semibold text-[#E85D75]">
                                -{formatINR(group.net_balance_cents)}
                              </span>
                            ) : (
                              <span className="text-[#8E8880]">Settled up</span>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {group.role === "admin" && (
                              <button
                                type="button"
                                onClick={(e) => openDeleteModal(e, group.id, group.name)}
                                className="text-xs text-[#8E8880] hover:text-[#E85D75] hover:bg-[#710014]/35 px-2 py-1 rounded-lg transition cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                            <span className="text-[#8E8880] group-hover:text-[#D4AF37] group-hover:translate-x-0.5 transition-all text-sm">
                              →
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}

                  {/* Dashed "+ Start another group" Tile */}
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateForm(true);
                      setError("");
                    }}
                    className="min-h-[146px] rounded-2xl border border-dashed border-[#383032] hover:border-[#D4AF37]/60 bg-[#1A1718]/45 hover:bg-[#710014]/15 p-5 flex flex-col items-center justify-center gap-2 text-center transition cursor-pointer group"
                  >
                    <div className="h-10 w-10 rounded-full bg-[#262122] group-hover:bg-[#710014]/50 border border-[#383032] group-hover:border-[#D4AF37]/45 flex items-center justify-center text-[#9E978F] group-hover:text-[#D4AF37] transition">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                      </svg>
                    </div>
                    <p className="text-sm font-medium text-[#D5CFC7] group-hover:text-[#D4AF37] transition">
                      Start another group
                    </p>
                    <p className="text-xs text-[#8E8880]">
                      Trips, roommates, dinners, or events
                    </p>
                  </button>
                </div>
              )}
            </section>

            {/* Right Column: Insights & Progress Rail */}
            <aside className="space-y-4">
              {/* Balance Pulse Widget */}
              <div className="bg-[#1D1A1B]/90 border border-[#2E292A] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#F2F1ED]">Balance Pulse</h3>
                  <span className="text-[11px] font-medium text-[#D4AF37]">
                    {owedRatio}% positive
                  </span>
                </div>

                <div className="h-2.5 w-full rounded-full bg-[#2A2425] overflow-hidden flex">
                  <div
                    className="h-full bg-gradient-to-r from-[#D4AF37] to-[#E5C66B] transition-all duration-500"
                    style={{ width: `${owedRatio}%` }}
                  />
                  {totalVolume > 0 && owedRatio < 100 && (
                    <div
                      className="h-full bg-[#9B1B30] transition-all duration-500"
                      style={{ width: `${100 - owedRatio}%` }}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-xl bg-[#141212] border border-[#2B2526] p-3">
                    <p className="text-[11px] text-[#8E8880]">Active Groups</p>
                    <p className="text-lg font-bold text-[#F2F1ED] mt-0.5">{groups.length}</p>
                  </div>
                  <div className="rounded-xl bg-[#141212] border border-[#2B2526] p-3">
                    <p className="text-[11px] text-[#8E8880]">Need Settling</p>
                    <p className="text-lg font-bold text-[#D4AF37] mt-0.5">
                      {groups.filter((g) => g.net_balance_cents !== 0).length}
                    </p>
                  </div>
                </div>
              </div>

              {/* Dynamic Quick Checklist */}
              <div className="bg-[#1D1A1B]/90 border border-[#2E292A] rounded-2xl p-5 space-y-3.5">
                <h3 className="text-sm font-semibold text-[#F2F1ED]">Quick Progress</h3>
                <ul className="space-y-2.5 text-xs">
                  {[
                    { label: "Create your first group", done: groups.length > 0 },
                    { label: "Add friends by email", done: hasMultiMemberGroup },
                    { label: "Log a shared expense", done: hasActivity || isAllSettled },
                    { label: "Clear all pending balances", done: isAllSettled },
                  ].map((step) => (
                    <li key={step.label} className="flex items-center gap-2.5">
                      <span
                        className={`h-5 w-5 rounded-full flex items-center justify-center shrink-0 border ${
                          step.done
                            ? "bg-[#710014]/50 border-[#D4AF37]/55 text-[#D4AF37]"
                            : "bg-[#262122] border-[#383032] text-[#6E6860]"
                        }`}
                      >
                        {step.done ? "✓" : "•"}
                      </span>
                      <span className={step.done ? "text-[#F2F1ED]" : "text-[#8E8880]"}>
                        {step.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </AppLayout>

      {/* Custom Dark Confirm Delete Group Modal */}
      {deleteTarget && (
        <div
          onClick={() => !deleting && setDeleteTarget(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#1D1A1B] border border-[#D4AF37]/30 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#E85D75]">
                Permanent Action
              </p>
              <h3 className="text-lg font-bold text-[#F2F1ED] mt-0.5">Delete Group</h3>
            </div>
            <p className="text-sm text-[#D5CFC7] leading-relaxed">
              Delete <strong className="text-[#F2F1ED]">&ldquo;{deleteTarget.name}&rdquo;</strong>? All expenses, splits, and settlements inside this group will be permanently removed.
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl bg-[#262122] hover:bg-[#322B2D] text-sm font-medium text-[#D5CFC7] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDeleteGroup}
                className="px-4 py-2 rounded-xl bg-[#710014] hover:bg-[#8F001A] border border-[#E85D75]/40 disabled:opacity-50 text-sm font-semibold text-[#F2F1ED] transition cursor-pointer"
              >
                {deleting ? "Deleting..." : "Delete Group"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auto-Dismissing Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-xl border px-4 py-3 shadow-2xl flex items-center gap-3 text-sm font-medium backdrop-blur-md ${
            toast.type === "success"
              ? "bg-[#1D1A1B]/95 border-[#D4AF37]/45 text-[#F2F1ED]"
              : "bg-[#2B1015]/95 border-[#E85D75]/45 text-[#F2B8C2]"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full shrink-0 ${
              toast.type === "success" ? "bg-[#D4AF37]" : "bg-[#E85D75]"
            }`}
          />
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-xs opacity-70 hover:opacity-100 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}