import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import AddExpenseForm from "../components/AddExpenseForm";
import AppLayout from "../components/AppLayout";

const formatINR = (cents) => `₹${(Math.abs(cents) / 100).toFixed(2)}`;

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const AVATAR_THEMES = [
  "from-[#D4AF37]/25 to-[#710014]/20 border-[#D4AF37]/40 text-[#E5C66B]",
  "from-[#710014]/45 to-[#2B1519]/40 border-[#9B1B30]/50 text-[#F2F1ED]",
  "from-[#F2F1ED]/15 to-[#D4AF37]/10 border-[#F2F1ED]/25 text-[#F2F1ED]",
  "from-[#B8860B]/25 to-[#4A000D]/25 border-[#D4AF37]/35 text-[#E8D59E]",
  "from-[#8F001A]/35 to-[#D4AF37]/15 border-[#D4AF37]/35 text-[#F2F1ED]",
];

function getTheme(label = "") {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_THEMES[Math.abs(hash) % AVATAR_THEMES.length];
}

function getInitials(name = "") {
  return (name || "?")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const NOTE_PRESETS = ["Paid via UPI", "Cash", "Bank Transfer", "Card"];

export default function GroupDetails() {
  const { groupId } = useParams();
  const { user } = useAuth();

  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [suggestedSettlements, setSuggestedSettlements] = useState([]);
  const [recordedSettlements, setRecordedSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Add member form state
  const [email, setEmail] = useState("");
  const [addingMember, setAddingMember] = useState(false);

  // Settle Up modal state
  const [settleTarget, setSettleTarget] = useState(null);
  const [settleAmount, setSettleAmount] = useState("");
  const [settleNote, setSettleNote] = useState("Paid via UPI");
  const [settling, setSettling] = useState(false);

  // Confirm delete / undo modal state
  // { type: "expense" | "settlement", id: string, title: string, message: string, confirmLabel: string }
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  // Toast state: { type: "success" | "error", text: string } | null
  const [toast, setToast] = useState(null);

  const showToast = (type, text) => {
    setToast({ type, text });
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Close open modals on Escape key
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        if (!settling) setSettleTarget(null);
        if (!confirmLoading) setConfirmAction(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [settling, confirmLoading]);

  const fetchAll = async () => {
    try {
      setLoadError("");
      const [groupRes, expensesRes, balancesRes, settlementsRes] = await Promise.all([
        api.get(`/groups/${groupId}`),
        api.get(`/groups/${groupId}/expenses`),
        api.get(`/groups/${groupId}/balances`),
        api.get(`/groups/${groupId}/settlements`),
      ]);

      setGroup(groupRes.data.group);
      setMembers(groupRes.data.members || []);
      setExpenses(expensesRes.data.expenses || []);
      setBalances(balancesRes.data.balances || []);
      setSuggestedSettlements(balancesRes.data.settlements || []);
      setRecordedSettlements(settlementsRes.data.settlements || []);
    } catch (err) {
      setLoadError(err.response?.data?.error || "Failed to load group");
      setGroup(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchAll();
  }, [groupId]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setAddingMember(true);
    try {
      const res = await api.post(`/groups/${groupId}/members`, { email });
      showToast("success", `Added ${res.data.member.name} to ${group.name}`);
      setEmail("");
      await fetchAll();
    } catch (err) {
      showToast("error", err.response?.data?.error || "Failed to add member");
    } finally {
      setAddingMember(false);
    }
  };

  const openSettleModal = (suggestion) => {
    setSettleTarget(suggestion);
    setSettleAmount((suggestion.amount_cents / 100).toFixed(2));
    setSettleNote("Paid via UPI");
  };

  const handleConfirmSettle = async (e) => {
    e.preventDefault();
    if (!settleTarget) return;

    const parsed = Number(settleAmount);
    const amountCents = Math.round(parsed * 100);
    if (!Number.isFinite(parsed) || amountCents <= 0) {
      showToast("error", "Enter a valid payment amount greater than ₹0");
      return;
    }

    setSettling(true);
    try {
      await api.post(`/groups/${groupId}/settlements`, {
        payer_id: settleTarget.from_user_id,
        payee_id: settleTarget.to_user_id,
        amount_cents: amountCents,
        note: settleNote.trim() || undefined,
      });
      showToast(
        "success",
        `Recorded ${formatINR(amountCents)} from ${settleTarget.from_name} to ${settleTarget.to_name}`
      );
      setSettleTarget(null);
      await fetchAll();
    } catch (err) {
      showToast("error", err.response?.data?.error || "Failed to record settlement");
    } finally {
      setSettling(false);
    }
  };

  const handleRunConfirmAction = async () => {
    if (!confirmAction) return;
    setConfirmLoading(true);
    try {
      if (confirmAction.type === "expense") {
        await api.delete(`/groups/${groupId}/expenses/${confirmAction.id}`);
        showToast("success", "Expense deleted and balances updated");
      } else {
        await api.delete(`/groups/${groupId}/settlements/${confirmAction.id}`);
        showToast("success", "Settlement undone and balances recalculated");
      }
      setConfirmAction(null);
      await fetchAll();
    } catch (err) {
      showToast("error", err.response?.data?.error || "Action failed");
    } finally {
      setConfirmLoading(false);
    }
  };

  const currentUserRole = members.find((m) => m.id === user?.id)?.role;
  const myBalanceCents = balances.find((b) => b.user_id === user?.id)?.net_balance_cents || 0;

  const totalGroupSpendCents = useMemo(
    () => expenses.reduce((sum, exp) => sum + exp.amount_cents, 0),
    [expenses]
  );

  if (loading) {
    return (
      <AppLayout>
        <div className="space-y-6 animate-pulse">
          <div className="h-36 rounded-2xl bg-[#1D1A1B]/80 border border-[#2E292A]" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-44 rounded-2xl bg-[#1D1A1B]/80 border border-[#2E292A]" />
            <div className="h-44 rounded-2xl bg-[#1D1A1B]/80 border border-[#2E292A]" />
          </div>
          <div className="h-64 rounded-2xl bg-[#1D1A1B]/80 border border-[#2E292A]" />
        </div>
      </AppLayout>
    );
  }

  if (!group) {
    return (
      <AppLayout>
        <div className="bg-[#1D1A1B]/95 border border-[#2E292A] rounded-2xl p-8 text-center space-y-4 max-w-lg mx-auto mt-10">
          <p className="text-[#E85D75] font-medium">{loadError || "Group not found"}</p>
          <Link
            to="/dashboard"
            className="inline-block px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C66B] text-sm font-bold text-[#161616] transition"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </AppLayout>
    );
  }

  const groupTheme = getTheme(group.name);

  return (
    <AppLayout>
      <div className="space-y-7">
        {/* Hero Group Header */}
        <section className="relative overflow-hidden rounded-2xl border border-[#D4AF37]/25 bg-gradient-to-br from-[#710014]/55 via-[#1F1A1B] to-[#1A1818] p-6 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)]">
          <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-[#D4AF37]/12 blur-3xl" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D4AF37]/45 to-transparent" />

          <div className="relative space-y-5">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D4AF37] hover:text-[#E5C66B] transition"
            >
              <span>←</span> Back to Dashboard
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-center gap-4 min-w-0">
                <div
                  className={`h-13 w-13 rounded-2xl bg-gradient-to-br border flex items-center justify-center font-bold text-lg shrink-0 ${groupTheme}`}
                >
                  {group.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F2F1ED] truncate">
                      {group.name}
                    </h1>
                    {currentUserRole && (
                      <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-[#161616]/75 text-[#D4AF37] border border-[#D4AF37]/35 uppercase tracking-wider">
                        {currentUserRole}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#D5CFC7]/85 mt-1">
                    {group.description ||
                      `${members.length} ${members.length === 1 ? "member" : "members"} splitting expenses together`}
                  </p>
                </div>
              </div>

              {/* Quick Group Stats */}
              <div className="grid grid-cols-3 gap-3 shrink-0">
                <div className="rounded-xl bg-[#161616]/75 border border-[#352C2E] px-3.5 py-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#9E978F] font-semibold">
                    Total Spend
                  </p>
                  <p className="text-base sm:text-lg font-bold text-[#F2F1ED] mt-0.5">
                    {formatINR(totalGroupSpendCents)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#161616]/75 border border-[#352C2E] px-3.5 py-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#9E978F] font-semibold">
                    Your Net
                  </p>
                  <p
                    className={`text-base sm:text-lg font-bold mt-0.5 ${
                      myBalanceCents > 0
                        ? "text-[#D4AF37]"
                        : myBalanceCents < 0
                        ? "text-[#E85D75]"
                        : "text-[#D5CFC7]"
                    }`}
                  >
                    {myBalanceCents > 0 ? "+" : myBalanceCents < 0 ? "-" : ""}
                    {formatINR(myBalanceCents)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#161616]/75 border border-[#352C2E] px-3.5 py-2.5">
                  <p className="text-[10px] uppercase tracking-wider text-[#9E978F] font-semibold">
                    Expenses
                  </p>
                  <p className="text-base sm:text-lg font-bold text-[#E5C66B] mt-0.5">
                    {expenses.length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Balances & Suggested Settlements */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Net Balances */}
          <div className="bg-[#1D1A1B]/95 border border-[#2E292A] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F2F1ED]">Net Balances</h2>
              <span className="text-xs text-[#8E8880]">{balances.length} members</span>
            </div>

            <ul className="divide-y divide-[#2A2425]">
              {balances.map((b) => {
                const isMe = b.user_id === user?.id;
                return (
                  <li key={b.user_id} className="py-3 flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`h-8 w-8 rounded-full bg-gradient-to-br border flex items-center justify-center text-[11px] font-bold shrink-0 ${getTheme(
                          b.name
                        )}`}
                      >
                        {getInitials(b.name)}
                      </div>
                      <span className="text-[#F2F1ED] truncate font-medium">
                        {b.name}
                        {isMe && <span className="text-xs text-[#8E8880] font-normal ml-1.5">(You)</span>}
                      </span>
                    </div>

                    {b.net_balance_cents > 0 ? (
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#D4AF37]/12 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-semibold">
                        gets back {formatINR(b.net_balance_cents)}
                      </span>
                    ) : b.net_balance_cents < 0 ? (
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#710014]/35 border border-[#E85D75]/35 text-[#E85D75] text-xs font-semibold">
                        owes {formatINR(b.net_balance_cents)}
                      </span>
                    ) : (
                      <span className="shrink-0 px-2.5 py-1 rounded-lg bg-[#262122] text-[#8E8880] text-xs">
                        settled up
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Suggested Settlements */}
          <div className="bg-[#1D1A1B]/95 border border-[#2E292A] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F2F1ED]">Suggested Settlements</h2>
              {suggestedSettlements.length > 0 && (
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#710014]/45 text-[#E5C66B] border border-[#D4AF37]/35 font-medium">
                  {suggestedSettlements.length} pending
                </span>
              )}
            </div>

            {suggestedSettlements.length === 0 ? (
              <div className="rounded-xl bg-[#141212]/80 border border-[#D4AF37]/25 p-5 text-center space-y-1">
                <p className="text-sm font-medium text-[#D4AF37]">Everyone is settled up!</p>
                <p className="text-xs text-[#9E978F]">
                  No repayments are needed in this group right now.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {suggestedSettlements.map((s) => (
                  <li
                    key={`${s.from_user_id}-${s.to_user_id}`}
                    className="bg-[#141212]/85 border border-[#2E292A] hover:border-[#D4AF37]/45 rounded-xl px-4 py-3 text-sm flex items-center justify-between gap-3 transition"
                  >
                    <div className="min-w-0">
                      <p className="truncate">
                        <strong className="text-[#E85D75]">{s.from_name}</strong>{" "}
                        <span className="text-[#8E8880] mx-1">→</span>{" "}
                        <strong className="text-[#D4AF37]">{s.to_name}</strong>
                      </p>
                      <p className="font-bold text-[#F2F1ED] mt-0.5 text-base">
                        {formatINR(s.amount_cents)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openSettleModal(s)}
                      className="shrink-0 px-3.5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C66B] text-xs font-bold text-[#161616] shadow-md shadow-black/50 transition cursor-pointer"
                    >
                      Settle Up
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Main 2-Column Workspace: Left (Add Expense + Feeds), Right (Members & Invite) */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          {/* Left 2 Columns */}
          <div className="xl:col-span-2 space-y-6">
            {/* Add Expense Form */}
            <AddExpenseForm
              groupId={groupId}
              members={members}
              currentUserId={user?.id}
              onExpenseAdded={async () => {
                await fetchAll();
                showToast("success", "Expense added and balances updated");
              }}
            />

            {/* Expenses Feed */}
            <section className="bg-[#1D1A1B]/95 border border-[#2E292A] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#F2F1ED]">
                  Expenses <span className="text-[#8E8880] font-normal">({expenses.length})</span>
                </h2>
                {expenses.length > 0 && (
                  <span className="text-xs text-[#9E978F]">
                    Total {formatINR(totalGroupSpendCents)}
                  </span>
                )}
              </div>

              {expenses.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#332C2D] p-8 text-center">
                  <p className="text-sm text-[#F2F1ED] font-medium">No expenses yet</p>
                  <p className="text-xs text-[#8E8880] mt-1">
                    Log your first shared bill using the form above.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#2A2425]">
                  {expenses.map((exp) => {
                    const canDelete = exp.created_by === user?.id || currentUserRole === "admin";
                    return (
                      <li key={exp.id} className="py-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-semibold text-[#F2F1ED] truncate">
                                {exp.description}
                              </h3>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#262122] text-[#D4AF37] border border-[#D4AF37]/25 uppercase tracking-wider">
                                {exp.split_type}
                              </span>
                            </div>
                            <p className="text-xs text-[#9E978F] mt-1">
                              Paid by <span className="text-[#F2F1ED] font-medium">{exp.paid_by_name}</span> •{" "}
                              {formatDate(exp.created_at)}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-bold text-[#D4AF37] text-base">
                              {formatINR(exp.amount_cents)}
                            </p>
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    type: "expense",
                                    id: exp.id,
                                    title: "Delete Expense",
                                    message: `Remove "${exp.description}" (${formatINR(
                                      exp.amount_cents
                                    )})? All group balances will recalculate automatically.`,
                                    confirmLabel: "Delete Expense",
                                  })
                                }
                                className="text-xs text-[#8E8880] hover:text-[#E85D75] mt-1 transition cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {exp.splits.map((s) => (
                            <span
                              key={s.user_id}
                              className="text-xs bg-[#141212]/80 border border-[#2E292A] text-[#D5CFC7] px-2.5 py-1 rounded-lg"
                            >
                              {s.user_name}: <span className="text-[#F2F1ED] font-medium">{formatINR(s.owed_cents)}</span>
                            </span>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Settlement History */}
            <section className="bg-[#1D1A1B]/95 border border-[#2E292A] rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-semibold text-[#F2F1ED]">
                Settlement History{" "}
                <span className="text-[#8E8880] font-normal">({recordedSettlements.length})</span>
              </h2>

              {recordedSettlements.length === 0 ? (
                <p className="text-xs text-[#8E8880]">
                  Recorded repayments will show up here once someone settles up.
                </p>
              ) : (
                <ul className="divide-y divide-[#2A2425]">
                  {recordedSettlements.map((s) => {
                    const canDelete = s.created_by === user?.id || currentUserRole === "admin";
                    return (
                      <li key={s.id} className="py-3.5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-8 w-8 rounded-xl bg-[#710014]/40 border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37] shrink-0 text-xs font-bold">
                            ✓
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm text-[#F2F1ED] truncate">
                              <strong className="text-[#E5C66B]">{s.payer_name}</strong> paid{" "}
                              <strong className="text-[#D4AF37]">{s.payee_name}</strong>
                            </p>
                            <p className="text-xs text-[#9E978F] mt-0.5 truncate">
                              {s.note ? `${s.note} • ` : ""}
                              {formatDate(s.created_at)}
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-[#D4AF37]">
                            {formatINR(s.amount_cents)}
                          </p>
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  type: "settlement",
                                  id: s.id,
                                  title: "Undo Settlement",
                                  message: `Undo the ${formatINR(s.amount_cents)} payment from ${
                                    s.payer_name
                                  } to ${s.payee_name}? Balances will revert accordingly.`,
                                  confirmLabel: "Undo Settlement",
                                })
                              }
                              className="text-xs text-[#8E8880] hover:text-[#E85D75] mt-0.5 transition cursor-pointer"
                            >
                              Undo
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>

          {/* Right Rail: Members & Invite */}
          <aside className="bg-[#1D1A1B]/95 border border-[#2E292A] rounded-2xl p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#F2F1ED]">
                Members <span className="text-[#8E8880] font-normal">({members.length})</span>
              </h2>
            </div>

            <ul className="divide-y divide-[#2A2425]">
              {members.map((member) => (
                <li key={member.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-full bg-gradient-to-br border flex items-center justify-center text-xs font-bold shrink-0 ${getTheme(
                        member.name
                      )}`}
                    >
                      {getInitials(member.name)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F2F1ED] truncate">
                        {member.name}
                        {member.id === user?.id && (
                          <span className="text-xs text-[#8E8880] font-normal ml-1">(You)</span>
                        )}
                      </p>
                      <p className="text-xs text-[#8E8880] truncate">{member.email}</p>
                    </div>
                  </div>
                  <span className="shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#262122] text-[#D4AF37] border border-[#D4AF37]/25 uppercase tracking-wider">
                    {member.role}
                  </span>
                </li>
              ))}
            </ul>

            <form onSubmit={handleAddMember} className="pt-4 border-t border-[#2C2627] space-y-3">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D5CFC7]">
                  Invite Member
                </h3>
                <p className="text-xs text-[#8E8880] mt-0.5">
                  Add anyone with a registered Split Settle email.
                </p>
              </div>
              <input
                type="email"
                placeholder="friend@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37]"
                required
              />
              <button
                type="submit"
                disabled={addingMember}
                className="w-full py-2.5 bg-[#710014] hover:bg-[#8F001A] border border-[#D4AF37]/35 disabled:opacity-50 font-semibold rounded-xl text-sm text-[#F2F1ED] shadow-lg shadow-black/50 transition cursor-pointer"
              >
                {addingMember ? "Adding..." : "+ Add Member"}
              </button>
            </form>
          </aside>
        </div>
      </div>

      {/* Custom Dark Settle Up Modal */}
      {settleTarget && (
        <div
          onClick={() => !settling && setSettleTarget(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#1D1A1B] border border-[#D4AF37]/30 rounded-2xl p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#D4AF37]">
                  Record Settlement
                </p>
                <h3 className="text-xl font-bold text-[#F2F1ED] mt-0.5">Settle Up</h3>
              </div>
              <button
                type="button"
                onClick={() => !settling && setSettleTarget(null)}
                className="text-[#9E978F] hover:text-[#F2F1ED] p-1 cursor-pointer"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            <div className="rounded-xl bg-[#141212] border border-[#352C2E] px-4 py-3 flex items-center justify-between text-sm">
              <span className="font-semibold text-[#E85D75]">{settleTarget.from_name}</span>
              <span className="text-xs text-[#8E8880] uppercase tracking-wider">pays →</span>
              <span className="font-semibold text-[#D4AF37]">{settleTarget.to_name}</span>
            </div>

            <form onSubmit={handleConfirmSettle} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#D5CFC7] mb-1.5">
                  Amount (₹) — edit for partial payment
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(e.target.value)}
                  className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-base font-semibold text-[#F2F1ED] focus:outline-none focus:border-[#D4AF37]"
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-[#D5CFC7]">
                  Payment Note (optional)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {NOTE_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSettleNote(preset)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                        settleNote === preset
                          ? "bg-[#710014]/55 text-[#E5C66B] border border-[#D4AF37]/45"
                          : "bg-[#262122] text-[#9E978F] border border-[#352C2E] hover:text-[#F2F1ED]"
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  maxLength={255}
                  placeholder="Add a note (e.g., GPay ref)"
                  value={settleNote}
                  onChange={(e) => setSettleNote(e.target.value)}
                  className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2 text-sm text-[#F2F1ED] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={settling}
                  onClick={() => setSettleTarget(null)}
                  className="px-4 py-2 rounded-xl bg-[#262122] hover:bg-[#322B2D] text-sm font-medium text-[#D5CFC7] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={settling}
                  className="px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C66B] disabled:opacity-50 text-sm font-bold text-[#161616] shadow-lg shadow-black/50 transition cursor-pointer"
                >
                  {settling ? "Recording..." : "Confirm Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Dark Confirm Delete / Undo Modal */}
      {confirmAction && (
        <div
          onClick={() => !confirmLoading && setConfirmAction(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#1D1A1B] border border-[#D4AF37]/30 rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-bold text-[#F2F1ED]">{confirmAction.title}</h3>
            <p className="text-sm text-[#D5CFC7] leading-relaxed">{confirmAction.message}</p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={confirmLoading}
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl bg-[#262122] hover:bg-[#322B2D] text-sm font-medium text-[#D5CFC7] transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmLoading}
                onClick={handleRunConfirmAction}
                className="px-4 py-2 rounded-xl bg-[#710014] hover:bg-[#8F001A] border border-[#E85D75]/40 disabled:opacity-50 text-sm font-semibold text-[#F2F1ED] transition cursor-pointer"
              >
                {confirmLoading ? "Processing..." : confirmAction.confirmLabel}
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
    </AppLayout>
  );
}