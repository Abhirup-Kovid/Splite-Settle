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

    const duplicate = await client.query(
      `SELECT id FROM groups
       WHERE created_by = $1 AND LOWER(name) = LOWER($2)`,
      [userId, name]
    );

    if (duplicate.rows.length > 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "You already have a group with this name" });
    }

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
         COALESCE(mc.member_count, 0)::int AS member_count,
         (
           COALESCE(ep.paid_cents, 0)
           - COALESCE(eo.owed_cents, 0)
           + COALESCE(sp.s_paid_cents, 0)
           - COALESCE(sr.s_recv_cents, 0)
         )::bigint AS net_balance_cents
       FROM group_members gm
       JOIN groups g ON gm.group_id = g.id
       LEFT JOIN (
         SELECT group_id, COUNT(*) AS member_count
         FROM group_members
         GROUP BY group_id
       ) mc ON mc.group_id = g.id
       LEFT JOIN (
         SELECT group_id, SUM(amount_cents) AS paid_cents
         FROM expenses
         WHERE paid_by = $1
         GROUP BY group_id
       ) ep ON ep.group_id = g.id
       LEFT JOIN (
         SELECT e.group_id, SUM(es.owed_cents) AS owed_cents
         FROM expense_splits es
         JOIN expenses e ON es.expense_id = e.id
         WHERE es.user_id = $1
         GROUP BY e.group_id
       ) eo ON eo.group_id = g.id
       LEFT JOIN (
         SELECT group_id, SUM(amount_cents) AS s_paid_cents
         FROM settlements
         WHERE payer_id = $1
         GROUP BY group_id
       ) sp ON sp.group_id = g.id
       LEFT JOIN (
         SELECT group_id, SUM(amount_cents) AS s_recv_cents
         FROM settlements
         WHERE payee_id = $1
         GROUP BY group_id
       ) sr ON sr.group_id = g.id
       WHERE gm.user_id = $1
       ORDER BY g.created_at DESC`,
      [userId]
    );

    const groups = result.rows.map((row) => ({
      ...row,
      net_balance_cents: Number(row.net_balance_cents),
    }));

    const summary = groups.reduce(
      (acc, g) => {
        if (g.net_balance_cents > 0) acc.total_owed_to_you_cents += g.net_balance_cents;
        if (g.net_balance_cents < 0) acc.total_you_owe_cents += Math.abs(g.net_balance_cents);
        acc.overall_net_cents += g.net_balance_cents;
        return acc;
      },
      { total_owed_to_you_cents: 0, total_you_owe_cents: 0, overall_net_cents: 0 }
    );

    res.json({ groups, summary });
  } catch (err) {
    console.error("GetUserGroups error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getGroupById = async (req, res) => {
  const { groupId } = req.params;
  const userId = req.user.userId;

  try {
    const membership = await pool.query(
      `SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2`,
      [groupId, userId]
    );

    if (membership.rows.length === 0) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }

    const groupResult = await pool.query(
      `SELECT id, name, description, created_by, created_at
       FROM groups
       WHERE id = $1`,
      [groupId]
    );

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
    const membership = await pool.query(
      `SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2`,
      [groupId, requesterId]
    );

    if (membership.rows.length === 0) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }

    const userResult = await pool.query(
      `SELECT id, name, email FROM users WHERE email = $1`,
      [email]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "No registered user found with that email" });
    }

    const userToAdd = userResult.rows[0];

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

export const deleteGroup = async (req, res) => {
  const { groupId } = req.params;
  const userId = req.user.userId;

  try {
    
    const membership = await pool.query(
      `SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2`,
      [groupId, userId]
    );

    if (membership.rows.length === 0) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }

    if (membership.rows[0].role !== "admin") {
      return res.status(403).json({ error: "Only group admins can delete a group" });
    }

    await pool.query(`DELETE FROM groups WHERE id = $1`, [groupId]);

    res.json({ message: "Group deleted successfully" });
  } catch (err) {
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid group ID" });
    }
    console.error("DeleteGroup error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};