import bcrypt from "bcryptjs"
import jwt from"jsonwebtoken"
import { z } from "zod"
import { pool } from "../db.js"

const registerSchema = z.object({
    name: z.string().trim().min(2,"Name must be atleast 2 characters"),
    email: z.string().trim().email("Invalid email address").toLowerCase(),
    password: z.string().min(6,"Password must be atleast 6 characters")
})

const loginSchema = z.object({
    email: z.string().trim().email("Invalid email address").toLowerCase(),
    password: z.string().trim().min(1,"Password required")
})

const signToken = (userId)=>{
    return jwt.sign({userId}, process.env.JWT_SECRET,{expiresIn:"7d"})
}

export const register = async(req, res)=>{
    const parsed = registerSchema.safeParse(req.body)
    if(!parsed.success){
        return res.status(400).json({error: parsed.error.issues[0].message});
    }//edge case

    const {name, email, password} = parsed.data

    try{
        const passwordHash = await bcrypt.hash(password,10)

        const result = await pool.query(
            `INSERT INTO  users (name,email,password_hash)
            VALUES ($1, $2, $3)
            RETURNING id, name, email, created_at
            `,
            [name, email, passwordHash]
        )

        const user = result.rows[0]
        const token = signToken(user.id)
        res.status(201).json({user, token});
    }

    catch(error){
        if(error.code === "23505"){
            return res.status(409).json({error:"Email is already registered"})
        }
        console.error("Register error", error)
        res.status(500).json({error:"Internal server error"})
    }
}

export const login = async (req, res)=>{
    const parsed = loginSchema.safeParse(req.body)
    if(!parsed.success){
        return res.status(400).json({error: parsed.error.issues[0].message})
    }

    const {email, password} = parsed.data

    try{
        const result = await pool.query(
            `SELECT id, name, email, password_hash, created_at
            FROM users
            WHERE email = $1`,
            [email]
        );

        const user = result.rows[0];
        if(!user){
            return res.status(401).json({error: "Invalid email or password"})
        }

        const isMatch = await bcrypt.compare(password, user.password_hash);
        if(!isMatch){
            return res.status(401).json("Invalid email or password")
        }

        const token = signToken(user.id)
        const { password_hash, ...safeUser } = user;

        res.json({user: safeUser, token})
    }
    catch(error){
        console.error('Login error', error)
        res.status(500).json({error: "Internal server error"})
    }
}

export const getMe = async (req, res)=>{
    try{
        const result = await pool.query(
            `SELECT id, name, email, created_at
            FROM users 
            WHERE id = $1
            `,
        [req.user.userId]
    )
    if(!result.rows[0]){
        return res.status(404).json({error: "User not found"})
    }
    res.json({user: result.rows[0]})
    }
    catch(error){
        console.error("GetMe Error ", error)
        res.status(500).json({error: "Internal server error"})
    }
}