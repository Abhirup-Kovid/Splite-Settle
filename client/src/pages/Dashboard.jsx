import { useEffect } from "react";
import { Link } from "react-router-dom"
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

export default function Dashboard(){
    const { user, logout } = useAuth();
    const [ groups, setGroups] = useState([])
    const [loading, setLoading] = useState(true)
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [error, setError] = useState("")
    const [creating, setCreating] = useState(false)

    const fetchGroups = async () => {
      try{
        const res = await api.get("/groups")
        setGroups(res.data.groups)
      }
      catch(err){
        console.log("Failed to fetch groups", err);
      }
      finally{
        setLoading(false)
      }
    }

    useEffect(()=>{
      fetchGroups()
    },[])

    const handleCreateGroup = async (e) => {
  e.preventDefault();
  setError("");
  setCreating(true);
  try {
    await api.post("/groups", { name, description });
    setName("");
    setDescription("");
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
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
  } catch (err) {
    setError(err.response?.data?.error || "Failed to delete group");
  }
};

return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-emerald-400">SplitSettle</h1>
            <p className="text-sm text-slate-400">
              Logged in as {user?.name} ({user?.email})
            </p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm cursor-pointer"
          >
            Log Out
          </button>
        </div>

        {/* Create Group Form */}
        <form
          onSubmit={handleCreateGroup}
          className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4"
        >
          <h2 className="text-lg font-semibold">Create a New Group</h2>
          {error && (
            <p className="text-sm text-red-400 bg-red-950/50 border border-red-800 rounded p-2">
              {error}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Group name (e.g., Goa Trip 2026)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 focus:outline-none focus:border-emerald-500"
              required
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 focus:outline-none focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-medium rounded-lg text-sm cursor-pointer"
          >
            {creating ? "Creating..." : "+ Create Group"}
          </button>
        </form>

        {/* Groups List */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Your Groups</h2>
          {loading ? (
            <p className="text-slate-400">Loading groups...</p>
          ) : groups.length === 0 ? (
            <p className="text-slate-400">No groups yet. Create one above to get started.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map((group) => (
              <Link
                key={group.id}
                to={`/groups/${group.id}`}
                className="block bg-slate-900 border border-slate-800 hover:border-emerald-500/60 rounded-xl p-5 transition"
              >
                <div className="flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-slate-100">{group.name}</h3>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-emerald-400 uppercase">
                    {group.role}
                  </span>
                </div>
                {group.description && (
                  <p className="text-sm text-slate-400 mt-1">{group.description}</p>
                )}
                <div className="flex items-center justify-between mt-4">
                  <p className="text-xs text-slate-500">
                    {group.member_count} {group.member_count === 1 ? "member" : "members"}
                  </p>
                  {group.role === "admin" && (
                    <button
                      onClick={(e) => handleDeleteGroup(e, group.id, group.name)}
                      className="text-xs text-red-400 hover:text-red-300 hover:bg-red-950/60 px-2 py-1 rounded cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </Link>
            ))}
              
            </div>
          )}
        </div>
      </div>
    </div>
  );
}