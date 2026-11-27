import express from "express"
import cors from "cors"
import {pool} from "./db.js"
import authRoutes from "./routes/auth.routes.js"
import groupRoutes from "./routes/groups.routes.js";
import expenseRoutes from "./routes/expenses.routes.js";
import settlementRoutes from "./routes/settlements.routes.js";

const app = express()
app.use(cors())
app.use(express.json())
app.use("/api/auth", authRoutes)
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/groups", expenseRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/groups", expenseRoutes);
app.use("/api/groups", settlementRoutes);
app.get("/api/health", async(req, res)=>{
    try{
        const result = await pool.query("SELECT NOW()")
        res.json({
            status:"OK",
            dbTime:result.rows[0].now
        })
    }
    catch(err){
        res.status(500).json({
            status: "error",
            message: err.message
        })
    }
})
const PORT = process.env.PORT || 5000

app.listen(PORT, ()=>console.log(`Server is running on ${PORT}`)
)
