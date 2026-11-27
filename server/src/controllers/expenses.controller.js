import { z } from "zod";
import { pool } from "../db.js";

const createExpenseSchema = z.object({
  description: z.string().trim().min(1, "Description is required").max(255),
  amount_cents: z.number().int("Amount must be an integer in paise/cents").positive("Amount must be greater than 0"),
  paid_by: z.string().uuid("Invalid payer user ID"),
  split_type: z.enum(["equal", "exact"]).default("equal"),
  participant_ids: z.array(z.string().uuid()).optional(),
  splits: z
    .array(
      z.object({
        user_id: z.string().uuid(),
        owed_cents: z.number().int().nonnegative(),
      })
    )
    .optional(),
});

const computeSettlements = (balances) => {
  const debtors = [];
  const creditors = [];

  for (const b of balances) {
    if (b.net_balance_cents < 0) {
      debtors.push({ user_id: b.user_id, name: b.name, amount: -b.net_balance_cents });
    } else if (b.net_balance_cents > 0) {
      creditors.push({ user_id: b.user_id, name: b.name, amount: b.net_balance_cents });
    }
  }

  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const transfer = Math.min(debtors[i].amount, creditors[j].amount);

    settlements.push({
      from_user_id: debtors[i].user_id,
      from_name: debtors[i].name,
      to_user_id: creditors[j].user_id,
      to_name: creditors[j].name,
      amount_cents: transfer,
    });

    debtors[i].amount -= transfer;
    creditors[j].amount -= transfer;

    if (debtors[i].amount === 0) i++;
    if (creditors[j].amount === 0) j++;
  }

  return settlements;
};

export const createExpense = async (req, res) => {
  const { groupId } = req.params;
  const requesterId = req.user.userId;

  const parsed = createExpenseSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0].message });
  }

  const { description, amount_cents, paid_by, split_type, participant_ids, splits } = parsed.data;

  try {
    const membersResult = await pool.query(
      `SELECT user_id FROM group_members WHERE group_id = $1`,
      [groupId]
    );
    const memberSet = new Set(membersResult.rows.map((r) => r.user_id));

    if (!memberSet.has(requesterId)) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }
    if (!memberSet.has(paid_by)) {
      return res.status(400).json({ error: "Payer must be a member of this group" });
    }

    let computedSplits = [];

    if (split_type === "equal") {
      const uniqueParticipants = [...new Set(participant_ids || [])];
      if (uniqueParticipants.length === 0) {
        return res.status(400).json({ error: "At least one participant is required for an equal split" });
      }
      for (const uid of uniqueParticipants) {
        if (!memberSet.has(uid)) {
          return res.status(400).json({ error: "All participants must be members of this group" });
        }
      }

      const base = Math.floor(amount_cents / uniqueParticipants.length);
      const remainder = amount_cents % uniqueParticipants.length;

      computedSplits = uniqueParticipants.map((uid, idx) => ({
        user_id: uid,
        owed_cents: base + (idx < remainder ? 1 : 0),
      }));
    } else {
      if (!splits || splits.length === 0) {
        return res.status(400).json({ error: "Splits are required for an exact split" });
      }

      const seen = new Set();
      let sum = 0;

      for (const s of splits) {
        if (!memberSet.has(s.user_id)) {
          return res.status(400).json({ error: "All split users must be members of this group" });
        }
        if (seen.has(s.user_id)) {
          return res.status(400).json({ error: "Duplicate user in splits" });
        }
        seen.add(s.user_id);
        sum += s.owed_cents;
      }

      if (sum !== amount_cents) {
        return res.status(400).json({
          error: `Split amounts (${sum}) must equal total expense (${amount_cents})`,
        });
      }

      computedSplits = splits;
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const expenseResult = await client.query(
        `INSERT INTO expenses (group_id, paid_by, description, amount_cents, split_type, created_by)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING id, group_id, paid_by, description, amount_cents, split_type, created_by, created_at`,
        [groupId, paid_by, description, amount_cents, split_type, requesterId]
      );

      const expense = expenseResult.rows[0];

      for (const split of computedSplits) {
        await client.query(
          `INSERT INTO expense_splits (expense_id, user_id, owed_cents)
           VALUES ($1, $2, $3)`,
          [expense.id, split.user_id, split.owed_cents]
        );
      }

      await client.query("COMMIT");

      res.status(201).json({
        expense: {
          ...expense,
          amount_cents: Number(expense.amount_cents),
          splits: computedSplits,
        },
      });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  } catch (err) {
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid group ID" });
    }
    console.error("CreateExpense error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getGroupExpenses = async (req, res) => {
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
         e.id,
         e.group_id,
         e.description,
         e.amount_cents,
         e.split_type,
         e.paid_by,
         payer.name AS paid_by_name,
         e.created_by,
         e.created_at,
         COALESCE(
           json_agg(
             json_build_object(
               'user_id', es.user_id,
               'user_name', u.name,
               'owed_cents', es.owed_cents
             )
           ) FILTER (WHERE es.user_id IS NOT NULL),
           '[]'
         ) AS splits
       FROM expenses e
       JOIN users payer ON e.paid_by = payer.id
       LEFT JOIN expense_splits es ON e.id = es.expense_id
       LEFT JOIN users u ON es.user_id = u.id
       WHERE e.group_id = $1
       GROUP BY e.id, payer.name
       ORDER BY e.created_at DESC`,
      [groupId]
    );

    const expenses = result.rows.map((row) => ({
      ...row,
      amount_cents: Number(row.amount_cents),
      splits: row.splits.map((s) => ({
        ...s,
        owed_cents: Number(s.owed_cents),
      })),
    }));

    res.json({ expenses });
  } catch (err) {
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid group ID" });
    }
    console.error("GetGroupExpenses error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const getGroupBalances = async (req, res) => {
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
         u.id AS user_id,
         u.name,
         u.email,
         COALESCE(p.total_paid_cents, 0)::bigint AS total_paid_cents,
         COALESCE(o.total_owed_cents, 0)::bigint AS total_owed_cents,
         COALESCE(sp.settlements_paid_cents, 0)::bigint AS settlements_paid_cents,
         COALESCE(sr.settlements_received_cents, 0)::bigint AS settlements_received_cents,
         (
           COALESCE(p.total_paid_cents, 0)
           - COALESCE(o.total_owed_cents, 0)
           + COALESCE(sp.settlements_paid_cents, 0)
           - COALESCE(sr.settlements_received_cents, 0)
         )::bigint AS net_balance_cents
       FROM group_members gm
       JOIN users u ON gm.user_id = u.id
       LEFT JOIN (
         SELECT paid_by, SUM(amount_cents) AS total_paid_cents
         FROM expenses
         WHERE group_id = $1
         GROUP BY paid_by
       ) p ON p.paid_by = u.id
       LEFT JOIN (
         SELECT es.user_id, SUM(es.owed_cents) AS total_owed_cents
         FROM expense_splits es
         JOIN expenses e ON es.expense_id = e.id
         WHERE e.group_id = $1
         GROUP BY es.user_id
       ) o ON o.user_id = u.id
       LEFT JOIN (
         SELECT payer_id, SUM(amount_cents) AS settlements_paid_cents
         FROM settlements
         WHERE group_id = $1
         GROUP BY payer_id
       ) sp ON sp.payer_id = u.id
       LEFT JOIN (
         SELECT payee_id, SUM(amount_cents) AS settlements_received_cents
         FROM settlements
         WHERE group_id = $1
         GROUP BY payee_id
       ) sr ON sr.payee_id = u.id
       WHERE gm.group_id = $1
       ORDER BY net_balance_cents DESC`,
      [groupId]
    );

    const balances = result.rows.map((row) => ({
      user_id: row.user_id,
      name: row.name,
      email: row.email,
      total_paid_cents: Number(row.total_paid_cents),
      total_owed_cents: Number(row.total_owed_cents),
      settlements_paid_cents: Number(row.settlements_paid_cents),
      settlements_received_cents: Number(row.settlements_received_cents),
      net_balance_cents: Number(row.net_balance_cents),
    }));

    const settlements = computeSettlements(balances);

    res.json({ balances, settlements });
  } catch (err) {
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid group ID" });
    }
    console.error("GetGroupBalances error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

export const deleteExpense = async (req, res) => {
  const { groupId, expenseId } = req.params;
  const userId = req.user.userId;

  try {
    const membership = await pool.query(
      `SELECT role FROM group_members WHERE group_id = $1 AND user_id = $2`,
      [groupId, userId]
    );
    if (membership.rows.length === 0) {
      return res.status(403).json({ error: "Access denied: You are not a member of this group" });
    }

    const expenseResult = await pool.query(
      `SELECT created_by FROM expenses WHERE id = $1 AND group_id = $2`,
      [expenseId, groupId]
    );
    if (expenseResult.rows.length === 0) {
      return res.status(404).json({ error: "Expense not found" });
    }

    const isCreator = expenseResult.rows[0].created_by === userId;
    const isAdmin = membership.rows[0].role === "admin";

    if (!isCreator && !isAdmin) {
      return res.status(403).json({ error: "Only the expense creator or a group admin can delete this expense" });
    }

    await pool.query(`DELETE FROM expenses WHERE id = $1 AND group_id = $2`, [expenseId, groupId]);

    res.json({ message: "Expense deleted successfully" });
  } catch (err) {
    if (err.code === "22P02") {
      return res.status(400).json({ error: "Invalid ID format" });
    }
    console.error("DeleteExpense error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};