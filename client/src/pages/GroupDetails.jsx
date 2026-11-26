import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";

export default function GroupDetail() {
  const { groupId } = useParams();
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchGroup = async () => {
    try {
      const res = await api.get(`/groups/${groupId}`);
      setGroup(res.data.group);
      setMembers(res.data.members);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load group");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroup();
  }, [groupId]);

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const res = await api.post(`/groups/${groupId}/members`, { email });
      setMembers((prev) => [...prev, res.data.member]);
      setSuccess(`Added ${res.data.member.name} to the group!`);
      setEmail("");
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add member");
    }
  };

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

          {/* Add Member Form */}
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

        {/* Sprint 3 Placeholder */}
        <div className="bg-slate-900/50 border border-dashed border-slate-800 rounded-xl p-6 text-center text-slate-500 text-sm">
          Expenses & Balances will live here in Sprint 3.
        </div>
      </div>
    </div>
  );
}