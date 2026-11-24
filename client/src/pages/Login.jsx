import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login(){
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const {login} = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async(e) => {
        e.preventDefault()
        setError("")
        try{
            await login(email, password)
            navigate("/dashboard")
        }
        catch(err){
            setError(err.response?.data?.error || "Login failed")
        }
    }

    return(
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100 p-4">
            <form onSubmit={handleSubmit} className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">

                <h1 className="text-2xl font-bold">Sign in to Split Settle</h1>

                {error && <p className="text-sm text-red-400 bg-red-950/50 border border-red-800 rounded p-2">{error}</p>}

                <input 
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}

                    className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 focus:outline-none focus:border-emerald-500"
                    required
                 />

                 <input 
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}

                    className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2 focus:outline-none focus:border-emerald-500"
                    required
                 />

                 <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 font-medium py-2 rounded-lg cursor-pointer">
                    Log In
                 </button>

                 <p className="text-sm text-slate-400 text-center">
                    Don't have an account? 
                    <Link to="/register" className="text-emerald-400 hover:underline">Register</Link>
                </p>

            </form>
        </div>
    )
}