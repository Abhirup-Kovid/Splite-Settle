import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const formatINR = (cents) => `₹${(Math.abs(cents) / 100).toFixed(2)}`;

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [groups, setGroups] = useState([]);
  const [summary, setSummary] = useState({
    total_owed_to_you_cents: 0,
    total_you_owe_cents: 0,
    overall_net_cents: 0,
  });
  const [loading, setLoading] = useState(true);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchGroups = async () => {
    try {
      const res = await api.get("/groups");
      setGroups(res.data.groups);
      if (res.data.summary) {
        setSummary(res.data.summary);
      }
      if (res.data.groups.length === 0) {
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
      setName("");
      setDescription("");
      setShowCreateForm(false);
      await fetchGroups();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to create group");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteGroup = async (e, groupId, groupName) => {
    e.preventDefault();
    e.stopPropagation();

    const confirmed = window.confirm(`Delete "${groupName}"? This cannot be undone.`);
    if (!confirmed) return;

    try {
      await api.delete(`/groups/${groupId}`);
      await fetchGroups();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete group");
    }
  };

  const initials = (user?.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-lg">
              S
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-100 leading-none">
                Split<span className="text-emerald-400">Settle</span>
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">Group expense ledger</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-emerald-300">
                {initials}
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-slate-200 leading-none">{user?.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{user?.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 transition cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Financial Summary Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">
              You&apos;re Owed
            </p>
            <p className="text-2xl font-bold text-emerald-400 mt-2">
              {formatINR(summary.total_owed_to_you_cents)}
            </p>
            <p className="text-xs text-slate-500 mt-1">Across all active groups</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">
              You Owe
            </p>
            <p className="text-2xl font-bold text-rose-400 mt-2">
              {formatINR(summary.total_you_owe_cents)}
            </p>
            <p className="text-xs text-slate-500 mt-1">Pending repayments</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-medium">
              Overall Net
            </p>
            <p
              className={`text-2xl font-bold mt-2 ${
                summary.overall_net_cents > 0
                  ? "text-emerald-400"
                  : summary.overall_net_cents < 0
                  ? "text-rose-400"
                  : "text-slate-300"
              }`}
            >
              {summary.overall_net_cents > 0 ? "+" : summary.overall_net_cents < 0 ? "-" : ""}
              {formatINR(summary.overall_net_cents)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {summary.overall_net_cents > 0
                ? "Net creditor"
                : summary.overall_net_cents < 0
                ? "Net debtor"
                : "All settled up"}
            </p>
          </div>
        </section>

        {/* Groups Header + Toggle Button */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-100">
                Your Groups <span className="text-slate-500 font-normal">({groups.length})</span>
              </h2>
            </div>
            <button
              onClick={() => {
                setShowCreateForm((prev) => !prev);
                setError("");
              }}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium text-white transition cursor-pointer"
            >
              {showCreateForm ? "Cancel" : "+ New Group"}
            </button>
          </div>

          {error && (
            <p className="text-sm text-rose-400 bg-rose-950/40 border border-rose-800/70 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {/* Collapsible Create Group Form */}
          {showCreateForm && (
            <form
              onSubmit={handleCreateGroup}
              className="bg-slate-900 border border-emerald-500/30 rounded-xl p-5 space-y-4"
            >
              <h3 className="text-sm font-semibold text-emerald-400 uppercase tracking-wider">
                Create a New Group
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Group name (e.g., Goa Trip 2026)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-lg bg-slate-800/80 border border-slate-700 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Description (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="rounded-lg bg-slate-800/80 border border-slate-700 px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-medium rounded-lg text-sm text-white cursor-pointer"
                >
                  {creating ? "Creating..." : "Create Group"}
                </button>
              </div>
            </form>
          )}

          {/* Groups Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-32 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse"
                />
              ))}
            </div>
          ) : groups.length === 0 ? (
            <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-xl p-10 text-center">
              <p className="text-slate-300 font-medium">No groups yet</p>
              <p className="text-sm text-slate-500 mt-1">
                Create your first group above to start splitting expenses.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map((group) => (
                <Link
                  key={group.id}
                  to={`/groups/${group.id}`}
                  className="group block bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-900 rounded-xl p-5 transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-slate-100 group-hover:text-emerald-300 transition truncate">
                        {group.name}
                      </h3>
                      {group.description && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                          {group.description}
                        </p>
                      )}
                    </div>
                    <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 uppercase tracking-wider">
                      {group.role}
                    </span>
                  </div>

                  {/* Per-Group Balance Badge */}
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-500">
                        {group.member_count} {group.member_count === 1 ? "member" : "members"}
                      </span>
                      <span className="text-slate-700">•</span>
                      {group.net_balance_cents > 0 ? (
                        <span className="text-xs font-medium text-emerald-400">
                          gets back {formatINR(group.net_balance_cents)}
                        </span>
                      ) : group.net_balance_cents < 0 ? (
                        <span className="text-xs font-medium text-rose-400">
                          owes {formatINR(group.net_balance_cents)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">settled up</span>
                      )}
                    </div>

                    {group.role === "admin" && (
                      <button
                        onClick={(e) => handleDeleteGroup(e, group.id, group.name)}
                        className="text-xs text-slate-500 hover:text-rose-400 hover:bg-rose-950/50 px-2 py-1 rounded transition cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}