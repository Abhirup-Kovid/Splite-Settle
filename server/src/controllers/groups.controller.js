import { z } from "zod";
import { pool } from "../db.js";

const createGroupSchema = z.object({
  name: z.string().trim().min(2, "Group name must be at least 2 characters").max(100),
  description: z.string().trim().max(500).optional(),
});

const addMemberSchema = z.object({
  email: z.string().trim().email("Invalid email address").toLowerCase(),
});

export const createGroup = async (req, res) => {
  const parsed = createGroupSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const { name, description } = parsed.data;
  const userId = req.user.userId;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const groupResult = await client.query(
      `INSERT INTO groups (name, description, created_by)
       VALUES ($1, $2, $3)
       RETURNING id, name, description, created_by, created_at`,
      [name, description || null, userId]
    );

    const group = groupResult.rows[0];

    await client.query(
      `INSERT INTO group_members (group_id, user_id, role)
       VALUES ($1, $2, 'admin')`,
      [group.id, userId]
    );

    await client.query("COMMIT");
    res.status(201).json({ group });
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("CreateGroup error:", err);
    res.status(500).json({ error: "Internal server error" });
  } finally {
    client.release();
  }
};

export const getUserGroups = async (req, res) => {
  const userId = req.user.userId;

  try {
    const result = await pool.query(
      `SELECT
         g.id,
         g.name,
         g.description,
         g.created_at,
         gm.role,
         (SELECT COUNT(*)::int FROM group_members WHERE group_id = g.id) AS member_count
       FROM groups g
       JOIN group_members gm ON g.id = gm.group_id
       WHERE gm.user_id = $1
       ORDER BY g.created_at DESC`,
      [userId]
    );

    res.json({ groups: result.rows });
  } catch (err) {
    console.error("GetUserGroups error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getGroupById = async (req, res) => {
  const { groupId } = req.params;
  const userId = req.user.userId;

  try {
    // 1. Verify the requester is actually a member of this group
    const membership = await pool.query(
      `SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2`,
      [groupId, userId]
    );

    if (membership.rows.length === 0) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }

    // 2. Fetch group details
    const groupResult = await pool.query(
      `SELECT id, name, description, created_by, created_at
       FROM groups
       WHERE id = $1`,
      [groupId]
    );

    // 3. Fetch all members of the group
    const membersResult = await pool.query(
      `SELECT u.id, u.name, u.email, gm.role, gm.joined_at
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       WHERE gm.group_id = $1
       ORDER BY gm.joined_at ASC`,
      [groupId]
    );

    res.json({
      group: groupResult.rows[0],
      members: membersResult.rows,
    });
  } catch (err) {
    // PostgreSQL 22P02 = invalid_text_representation (malformed UUID)
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid group ID" });
    }
    console.error("GetGroupById error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const addMember = async (req, res) => {
  const { groupId } = req.params;
  const requesterId = req.user.userId;

  const parsed = addMemberSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const { email } = parsed.data;

  try {
    // 1. Verify requester is a member of this group
    const membership = await pool.query(
      `SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2`,
      [groupId, requesterId]
    );

    if (membership.rows.length === 0) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }

    // 2. Find the user to add by email
    const userResult = await pool.query(
      `SELECT id, name, email FROM users WHERE email = $1`,
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "No registered user found with that email" });
    }

    const userToAdd = userResult.rows[0];

    // 3. Insert into group_members
    await pool.query(
      `INSERT INTO group_members (group_id, user_id, role)
       VALUES ($1, $2, 'member')`,
      [groupId, userToAdd.id]
    );

    res.status(201).json({
      member: { ...userToAdd, role: "member" },
    });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "User is already a member of this group" });
    }
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid group ID" });
    }
    console.error("AddMember error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};