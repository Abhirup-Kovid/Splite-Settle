import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import AddExpenseForm from "../components/AddExpenseForm";

const formatINR = (cents) => `₹${(Math.abs(cents) / 100).toFixed(2)}`;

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
  const [settlingIdx, setSettlingIdx] = useState(null);

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchAll = async () => {
    try {
      const [groupRes, expensesRes, balancesRes, settlementsRes] = await Promise.all([
        api.get(`/groups/${groupId}`),
        api.get(`/groups/${groupId}/expenses`),
        api.get(`/groups/${groupId}/balances`),
        api.get(`/groups/${groupId}/settlements`),
      ]);

      setGroup(groupRes.data.group);
      setMembers(groupRes.data.members);
      setExpenses(expensesRes.data.expenses);
      setBalances(balancesRes.data.balances);
      setSuggestedSettlements(balancesRes.data.settlements);
      setRecordedSettlements(settlementsRes.data.settlements);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load group");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [groupId]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await api.post(`/groups/${groupId}/members`, { email });
      setSuccess(`Added ${res.data.member.name} to the group!`);
      setEmail("");
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add member");
    }
  };

  const handleDeleteExpense = async (expenseId, description) => {
    const confirmed = window.confirm(`Delete expense "${description}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/groups/${groupId}/expenses/${expenseId}`);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete expense");
    }
  };

  const handleMarkAsPaid = async (settlement, idx) => {
    const note = window.prompt(
      `Record payment of ${formatINR(settlement.amount_cents)} from ${settlement.from_name} to ${settlement.to_name}?\n\nOptional note (e.g., UPI, Cash):`,
      "Paid via UPI"
    );

    if (note === null) return;

    setSettlingIdx(idx);
    setError("");
    try {
      await api.post(`/groups/${groupId}/settlements`, {
        payer_id: settlement.from_user_id,
        payee_id: settlement.to_user_id,
        amount_cents: settlement.amount_cents,
        note: note.trim() || undefined,
      });
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to record settlement");
    } finally {
      setSettlingIdx(null);
    }
  };

  const handleDeleteSettlement = async (settlementId) => {
    const confirmed = window.confirm("Undo this recorded settlement? Balances will recalculate.");
    if (!confirmed) return;

    try {
      await api.delete(`/groups/${groupId}/settlements/${settlementId}`);
      await fetchAll();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete settlement");
    }
  };

  const currentUserRole = members.find((m) => m.id === user?.id)?.role;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-300 flex items-center justify-center">
        Loading group...
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
        <div className="max-w-4xl mx-auto space-y-4">
          <p className="text-red-400">{error || "Group not found"}</p>
          <Link to="/dashboard" className="text-emerald-400 hover:underline text-sm">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="border-b border-slate-800 pb-4">
          <Link to="/dashboard" className="text-sm text-emerald-400 hover:underline">
            ← Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold mt-2">{group.name}</h1>
          {group.description && <p className="text-slate-400 text-sm mt-1">{group.description}</p>}
        </div>

        {/* Balances & Suggested Settlements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-lg font-semibold">Net Balances</h2>
            <ul className="divide-y divide-slate-800">
              {balances.map((b) => (
                <li key={b.user_id} className="py-2.5 flex items-center justify-between text-sm">
                  <span className="text-slate-200">{b.name}</span>
                  {b.net_balance_cents > 0 ? (
                    <span className="text-emerald-400 font-medium">
                      gets back {formatINR(b.net_balance_cents)}
                    </span>
                  ) : b.net_balance_cents < 0 ? (
                    <span className="text-red-400 font-medium">
                      owes {formatINR(b.net_balance_cents)}
                    </span>
                  ) : (
                    <span className="text-slate-500">settled up</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
            <h2 className="text-lg font-semibold">Suggested Settlements</h2>
            {suggestedSettlements.length === 0 ? (
              <p className="text-sm text-slate-400">Everyone is settled up!</p>
            ) : (
              <ul className="space-y-2.5">
                {suggestedSettlements.map((s, idx) => (
                  <li
                    key={`${s.from_user_id}-${s.to_user_id}`}
                    className="bg-slate-800/60 border border-slate-800 rounded-lg px-3 py-2.5 text-sm flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate">
                        <strong className="text-red-300">{s.from_name}</strong>{" "}
                        <span className="text-slate-400">pays</span>{" "}
                        <strong className="text-emerald-300">{s.to_name}</strong>
                      </p>
                      <p className="font-semibold text-slate-100 mt-0.5">
                        {formatINR(s.amount_cents)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleMarkAsPaid(s, idx)}
                      disabled={settlingIdx === idx}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-medium text-white cursor-pointer"
                    >
                      {settlingIdx === idx ? "Saving..." : "Mark as Paid"}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Add Expense Form */}
        <AddExpenseForm
          groupId={groupId}
          members={members}
          currentUserId={user?.id}
          onExpenseAdded={fetchAll}
        />

        {/* Expenses Feed */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-lg font-semibold">Expenses ({expenses.length})</h2>
          {expenses.length === 0 ? (
            <p className="text-sm text-slate-400">No expenses yet. Add one above.</p>
          ) : (
            <ul className="divide-y divide-slate-800">
              {expenses.map((exp) => {
                const canDelete = exp.created_by === user?.id || currentUserRole === "admin";
                return (
                  <li key={exp.id} className="py-4 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-slate-100">{exp.description}</h3>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-400 uppercase">
                            {exp.split_type}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Paid by <span className="text-slate-200">{exp.paid_by_name}</span> •{" "}
                          {new Date(exp.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-emerald-400">
                          {formatINR(exp.amount_cents)}
                        </p>
                        {canDelete && (
                          <button
                            onClick={() => handleDeleteExpense(exp.id, exp.description)}
                            className="text-xs text-red-400 hover:text-red-300 mt-1 cursor-pointer"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {exp.splits.map((s) => (
                        <span
                          key={s.user_id}
                          className="text-xs bg-slate-800/70 text-slate-300 px-2 py-0.5 rounded"
                        >
                          {s.user_name}: {formatINR(s.owed_cents)}
                        </span>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Settlement History */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-lg font-semibold">
            Settlement History ({recordedSettlements.length})
          </h2>
          {recordedSettlements.length === 0 ? (
            <p className="text-sm text-slate-400">No settlements recorded yet.</p>
          ) : (
            <ul className="divide-y divide-slate-800">
              {recordedSettlements.map((s) => {
                const canDelete = s.created_by === user?.id || currentUserRole === "admin";
                return (
                  <li key={s.id} className="py-3 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-100">
                        <strong className="text-emerald-300">{s.payer_name}</strong> paid{" "}
                        <strong className="text-emerald-300">{s.payee_name}</strong>
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {s.note ? `${s.note} • ` : ""}
                        {new Date(s.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-emerald-400">
                        {formatINR(s.amount_cents)}
                      </p>
                      {canDelete && (
                        <button
                          onClick={() => handleDeleteSettlement(s.id)}
                          className="text-xs text-red-400 hover:text-red-300 mt-0.5 cursor-pointer"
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
        </div>

        {/* Members Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="text-lg font-semibold">Members ({members.length})</h2>
          <ul className="divide-y divide-slate-800">
            {members.map((member) => (
              <li key={member.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-slate-100">{member.name}</p>
                  <p className="text-xs text-slate-400">{member.email}</p>
                </div>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-emerald-400 uppercase">
                  {member.role}
                </span>
              </li>
            ))}
          </ul>

          <form onSubmit={handleAddMember} className="pt-4 border-t border-slate-800 space-y-3">
            <h3 className="text-sm font-medium text-slate-300">Add a Member by Email</h3>
            {error && (
              <p className="text-sm text-red-400 bg-red-950/50 border border-red-800 rounded p-2">
                {error}
              </p>
            )}
            {success && (
              <p className="text-sm text-emerald-400 bg-emerald-950/50 border border-emerald-800 rounded p-2">
                {success}
              </p>
            )}
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="friend@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 font-medium rounded-lg text-sm cursor-pointer"
              >
                Add Member
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}