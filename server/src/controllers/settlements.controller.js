import { z } from "zod";
import { pool } from "../db.js";

const createSettlementSchema = z
  .object({
    payer_id: z.string().uuid("Invalid payer user ID"),
    payee_id: z.string().uuid("Invalid payee user ID"),
    amount_cents: z
      .number()
      .int("Amount must be an integer in paise/cents")
      .positive("Amount must be greater than 0"),
    note: z.string().trim().max(255).optional(),
  })
  .refine((data) => data.payer_id !== data.payee_id, {
    message: "Payer and payee cannot be the same user",
  });

export const createSettlement = async (req, res) => {
  const { groupId } = req.params;
  const requesterId = req.user.userId;

  const parsed = createSettlementSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const { payer_id, payee_id, amount_cents, note } = parsed.data;

  try {
    
    const membersResult = await pool.query(
      `SELECT user_id FROM group_members WHERE group_id = $1`,
      [groupId]
    );
    const memberSet = new Set(membersResult.rows.map((r) => r.user_id));

    if (!memberSet.has(requesterId)) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }
    if (!memberSet.has(payer_id) || !memberSet.has(payee_id)) {
      return res.status(400).json({ error: "Both payer and payee must be members of this group" });
    }

    const result = await pool.query(
      `INSERT INTO settlements (group_id, payer_id, payee_id, amount_cents, note, created_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, group_id, payer_id, payee_id, amount_cents, note, created_by, created_at`,
      [groupId, payer_id, payee_id, amount_cents, note || null, requesterId]
    );

    const settlement = result.rows[0];

    res.status(201).json({
      settlement: {
        ...settlement,
        amount_cents: Number(settlement.amount_cents),
      },
    });
  } catch (err) {
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid group ID" });
    }
    console.error("CreateSettlement error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getGroupSettlements = async (req, res) => {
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

    const result = await pool.query(
      `SELECT
         s.id,
         s.group_id,
         s.payer_id,
         payer.name AS payer_name,
         s.payee_id,
         payee.name AS payee_name,
         s.amount_cents,
         s.note,
         s.created_by,
         s.created_at
       FROM settlements s
       JOIN users payer ON s.payer_id = payer.id
       JOIN users payee ON s.payee_id = payee.id
       WHERE s.group_id = $1
       ORDER BY s.created_at DESC`,
      [groupId]
    );

    const settlements = result.rows.map((row) => ({
      ...row,
      amount_cents: Number(row.amount_cents),
    }));

    res.json({ settlements });
  } catch (err) {
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid group ID" });
    }
    console.error("GetGroupSettlements error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteSettlement = async (req, res) => {
  const { groupId, settlementId } = req.params;
  const userId = req.user.userId;

  try {
    const membership = await pool.query(
      `SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2`,
      [groupId, userId]
    );
    if (membership.rows.length === 0) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }

    const settlementResult = await pool.query(
      `SELECT created_by FROM settlements WHERE id = $1 AND group_id = $2`,
      [settlementId, groupId]
    );
    if (settlementResult.rows.length === 0) {
      return res.status(404).json({ error: "Settlement not found" });
    }

    const isCreator = settlementResult.rows[0].created_by === userId;
    const isAdmin = membership.rows[0].role === "admin";

    if (!isCreator && !isAdmin) {
      return res
        .status(403)
        .json({ error: "Only the settlement creator or a group admin can delete it" });
    }

    await pool.query(`DELETE FROM settlements WHERE id = $1 AND group_id = $2`, [
      settlementId,
      groupId,
    ]);

    res.json({ message: "Settlement deleted successfully" });
  } catch (err) {
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid ID format" });
    }
    console.error("DeleteSettlement error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};