import { useAuth } from "../context/AuthContext";

export default function Dashboard(){
    const { user, logout } = useAuth();

    return(
        <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-4xl mx-auto flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-emerald-400">SplitSettle</h1>
          <p className="text-sm text-slate-400">Logged in as {user?.name} ({user?.email})</p>
        </div>
        <button
          onClick={logout}
          className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm cursor-pointer"
        >
          Log Out
        </button>
      </div>
      
    </div>
    )
}