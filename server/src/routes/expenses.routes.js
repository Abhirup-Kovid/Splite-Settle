import { Router } from "express";
import { requiredAuth } from "../middleware/auth.middleware.js";
import {
  createExpense,
  getGroupExpenses,
  getGroupBalances,
  deleteExpense,
} from "../controllers/expenses.controller.js";

const router = Router();

router.use(requiredAuth);

router.post("/:groupId/expenses", createExpense);
router.get("/:groupId/expenses", getGroupExpenses);
router.get("/:groupId/balances", getGroupBalances);
router.delete("/:groupId/expenses/:expenseId", deleteExpense);

export default router;