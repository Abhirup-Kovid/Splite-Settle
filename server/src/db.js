import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";
const requiresSSL =
  isProduction || Boolean(process.env.DATABASE_URL?.includes("sslmode=require"));

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: requiresSSL ? { rejectUnauthorized: false } : false,
});

// Prevent unhandled crash if serverless Postgres (e.g. Neon) closes an idle connection
pool.on("error", (err) => {
  console.error("Unexpected idle PostgreSQL client error:", err.message);
});