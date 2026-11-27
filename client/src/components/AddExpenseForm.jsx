import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AddExpenseForm({ groupId, members, currentUserId, onExpenseAdded }) {
  const [description, setDescription] = useState("");
  const [amountRupees, setAmountRupees] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitType, setSplitType] = useState("equal");
  const [selectedIds, setSelectedIds] = useState([]);
  const [exactAmounts, setExactAmounts] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Sync defaults when members list loads or a new member is added
  useEffect(() => {
    if (members.length === 0) return;

    if (!paidBy) {
      const defaultPayer = members.find((m) => m.id === currentUserId)?.id || members[0].id;
      setPaidBy(defaultPayer);
    }

    setSelectedIds(members.map((m) => m.id));
  }, [members, currentUserId]);

  const toggleParticipant = (userId) => {
    setSelectedIds((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
    );
  };

  const handleExactChange = (userId, value) => {
    setExactAmounts((prev) => ({ ...prev, [userId]: value }));
  };

  const totalCents = Math.round((parseFloat(amountRupees) || 0) * 100);

  const exactSumCents = members.reduce((sum, m) => {
    const val = parseFloat(exactAmounts[m.id]) || 0;
    return sum + Math.round(val * 100);
  }, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (totalCents <= 0) {
      setError("Please enter an amount greater than ₹0");
      return;
    }

    let payload = {
      description,
      amount_cents: totalCents,
      paid_by: paidBy,
      split_type: splitType,
    };

    if (splitType === "equal") {
      if (selectedIds.length === 0) {
        setError("Select at least one person to split with");
        return;
      }
      payload.participant_ids = selectedIds;
    } else {
      if (exactSumCents !== totalCents) {
        setError(
          `Exact splits (₹${(exactSumCents / 100).toFixed(2)}) must equal total (₹${(
            totalCents / 100
          ).toFixed(2)})`
        );
        return;
      }
      payload.splits = members.map((m) => ({
        user_id: m.id,
        owed_cents: Math.round((parseFloat(exactAmounts[m.id]) || 0) * 100),
      }));
    }

    setSubmitting(true);
    try {
      await api.post(`/groups/${groupId}/expenses`, payload);
      setDescription("");
      setAmountRupees("");
      setExactAmounts({});
      setSelectedIds(members.map((m) => m.id));
      await onExpenseAdded();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add expense");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
    >
      <h2 className="text-lg font-semibold">Add an Expense</h2>

      {error && (
        <p className="text-sm text-red-400 bg-red-950/50 border border-red-800 rounded p-2">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          type="text"
          placeholder="Description (e.g., Dinner at Shack)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="md:col-span-2 rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
          required
        />
        <input
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Amount (₹)"
          value={amountRupees}
          onChange={(e) => setAmountRupees(e.target.value)}
          className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Paid by</label>
          <select
            value={paidBy}
            onChange={(e) => setPaidBy(e.target.value)}
            className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} {m.id === currentUserId ? "(You)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Split type</label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setSplitType("equal")}
              className={`py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                splitType === "equal"
                  ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
              }`}
            >
              Equal
            </button>
            <button
              type="button"
              onClick={() => setSplitType("exact")}
              className={`py-2 rounded-lg text-sm font-medium border cursor-pointer ${
                splitType === "exact"
                  ? "bg-emerald-600/20 border-emerald-500 text-emerald-300"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200"
              }`}
            >
              Exact Amounts
            </button>
          </div>
        </div>
      </div>

      {/* Split Participant Controls */}
      <div className="pt-2 border-t border-slate-800 space-y-2">
        {splitType === "equal" ? (
          <>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Split equally between:</span>
              {totalCents > 0 && selectedIds.length > 0 && (
                <span className="text-emerald-400">
                  ~₹{(totalCents / 100 / selectedIds.length).toFixed(2)} / person
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {members.map((m) => {
                const checked = selectedIds.includes(m.id);
                return (
                  <label
                    key={m.id}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm cursor-pointer ${
                      checked
                        ? "bg-slate-800 border-emerald-500/60 text-slate-100"
                        : "bg-slate-900 border-slate-800 text-slate-500"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleParticipant(m.id)}
                      className="accent-emerald-500"
                    />
                    {m.name}
                  </label>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Enter exact share (₹) per member:</span>
              <span
                className={
                  exactSumCents === totalCents && totalCents > 0
                    ? "text-emerald-400"
                    : "text-amber-400"
                }
              >
                ₹{(exactSumCents / 100).toFixed(2)} / ₹{(totalCents / 100).toFixed(2)}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-2 bg-slate-800/60 border border-slate-800 rounded-lg px-3 py-2"
                >
                  <span className="text-sm text-slate-200 truncate">{m.name}</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={exactAmounts[m.id] ?? ""}
                    onChange={(e) => handleExactChange(m.id, e.target.value)}
                    className="w-24 rounded bg-slate-900 border border-slate-700 px-2 py-1 text-sm text-right focus:outline-none focus:border-emerald-500"
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-medium rounded-lg text-sm cursor-pointer"
      >
        {submitting ? "Adding..." : "+ Add Expense"}
      </button>
    </form>
  );
}