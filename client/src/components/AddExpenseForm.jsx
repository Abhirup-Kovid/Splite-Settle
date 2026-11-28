import { useEffect, useState } from "react";
import api from "../api/axios";

export default function AddExpenseForm({ groupId, members, currentUserId, onExpenseAdded }) {
  const [description, setDescription] = useState("");
  const [amountRupees, setAmountRupees] = useState("");
  const [paidBy, setPaidBy] = useState(currentUserId || "");
  const [splitType, setSplitType] = useState("equal"); // "equal" | "exact"
  const [selectedIds, setSelectedIds] = useState([]);
  const [exactAmounts, setExactAmounts] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (currentUserId && !paidBy) {
      setPaidBy(currentUserId);
    }
  }, [currentUserId, paidBy]);

  useEffect(() => {
    if (members.length > 0 && selectedIds.length === 0) {
      setSelectedIds(members.map((m) => m.id));
    }
  }, [members]);

  const toggleMember = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleExactChange = (id, val) => {
    setExactAmounts((prev) => ({ ...prev, [id]: val }));
  };

  const parsedTotal = parseFloat(amountRupees) || 0;
  const exactSum = selectedIds.reduce(
    (sum, id) => sum + (parseFloat(exactAmounts[id]) || 0),
    0
  );
  const remainingExact = parsedTotal - exactSum;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!description.trim()) {
      setError("Please enter a description");
      return;
    }
    if (parsedTotal <= 0) {
      setError("Please enter a valid amount greater than ₹0");
      return;
    }
    if (selectedIds.length === 0) {
      setError("Select at least one member to split with");
      return;
    }

    const totalCents = Math.round(parsedTotal * 100);
    let payload = {
      description: description.trim(),
      amount_cents: totalCents,
      paid_by: paidBy,
      split_type: splitType,
    };

    if (splitType === "equal") {
      payload.participant_ids = selectedIds;
    } else {
      const exactSumCents = selectedIds.reduce(
        (acc, id) => acc + Math.round((parseFloat(exactAmounts[id]) || 0) * 100),
        0
      );
      if (exactSumCents !== totalCents) {
        setError(
          `Exact splits must add up to ₹${parsedTotal.toFixed(2)} (currently ₹${(
            exactSumCents / 100
          ).toFixed(2)})`
        );
        return;
      }
      payload.splits = selectedIds.map((id) => ({
        user_id: id,
        amount_cents: Math.round((parseFloat(exactAmounts[id]) || 0) * 100),
      }));
    }

    setSubmitting(true);
    try {
      await api.post(`/groups/${groupId}/expenses`, payload);
      setDescription("");
      setAmountRupees("");
      setExactAmounts({});
      setSplitType("equal");
      setSelectedIds(members.map((m) => m.id));
      onExpenseAdded();
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add expense");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#1D1A1B]/95 border border-[#D4AF37]/25 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl shadow-black/50"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#D4AF37]">
            New Entry
          </p>
          <h3 className="text-base font-bold text-[#F2F1ED] mt-0.5">Add Expense</h3>
        </div>

        {/* Split Mode Segmented Toggle */}
        <div className="inline-flex rounded-xl bg-[#141212] border border-[#352C2E] p-1">
          {["equal", "exact"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSplitType(mode)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
                splitType === mode
                  ? "bg-[#D4AF37] text-[#161616] shadow-xs"
                  : "text-[#9E978F] hover:text-[#F2F1ED]"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-[#710014]/40 border border-[#E85D75]/45 px-3.5 py-2.5 text-xs text-[#F2B8C2]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D5CFC7]">Description</label>
          <input
            type="text"
            placeholder="e.g., Dinner, Cab, Groceries"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37] transition"
            required
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[#D5CFC7]">Amount (₹)</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amountRupees}
            onChange={(e) => setAmountRupees(e.target.value)}
            className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] placeholder:text-[#7E7870] focus:outline-none focus:border-[#D4AF37] transition"
            required
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-xs font-medium text-[#D5CFC7]">Paid By</label>
        <select
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
          className="w-full rounded-xl bg-[#141212] border border-[#352C2E] px-3.5 py-2.5 text-sm text-[#F2F1ED] focus:outline-none focus:border-[#D4AF37] transition"
        >
          {members.map((m) => (
            <option key={m.id} value={m.id} className="bg-[#1A1718] text-[#F2F1ED]">
              {m.name} {m.id === currentUserId ? "(You)" : ""}
            </option>
          ))}
        </select>
      </div>

      {/* Split Participants */}
      <div className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-[#9E978F]">
            Split Between ({selectedIds.length} selected)
          </label>
          {splitType === "equal" && selectedIds.length > 0 && parsedTotal > 0 && (
            <span className="text-xs font-semibold text-[#D4AF37]">
              ₹{(parsedTotal / selectedIds.length).toFixed(2)} each
            </span>
          )}
          {splitType === "exact" && (
            <span
              className={`text-xs font-semibold ${
                Math.abs(remainingExact) < 0.005 ? "text-[#D4AF37]" : "text-[#E85D75]"
              }`}
            >
              {remainingExact >= 0
                ? `₹${remainingExact.toFixed(2)} remaining`
                : `₹${Math.abs(remainingExact).toFixed(2)} over`}
            </span>
          )}
        </div>

        <div className="space-y-2">
          {members.map((m) => {
            const checked = selectedIds.includes(m.id);
            return (
              <div
                key={m.id}
                onClick={() => toggleMember(m.id)}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                  checked
                    ? "bg-[#710014]/25 border-[#D4AF37]/40 text-[#F2F1ED]"
                    : "bg-[#141212]/70 border-[#2C2627] text-[#8E8880] hover:border-[#3A3234]"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {}}
                    className="h-4 w-4 rounded accent-[#D4AF37] cursor-pointer"
                  />
                  <span className="text-sm font-medium truncate">
                    {m.name}
                    {m.id === currentUserId ? " (You)" : ""}
                  </span>
                </div>

                {splitType === "exact" && checked && (
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={exactAmounts[m.id] || ""}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => handleExactChange(m.id, e.target.value)}
                    className="w-28 rounded-lg bg-[#161616] border border-[#383032] px-2.5 py-1 text-xs text-right text-[#F2F1ED] focus:outline-none focus:border-[#D4AF37]"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#E5C66B] disabled:opacity-50 text-[#161616] font-bold text-sm shadow-lg shadow-black/50 transition cursor-pointer"
      >
        {submitting ? "Adding Expense..." : "Add Expense"}
      </button>
    </form>
  );
}