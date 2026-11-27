import { Router } from "express";
import { requiredAuth } from "../middleware/auth.middleware.js";
import {
  createSettlement,
  getGroupSettlements,
  deleteSettlement,
} from "../controllers/settlements.controller.js";

const router = Router();

router.use(requiredAuth);

router.post("/:groupId/settlements", createSettlement);
router.get("/:groupId/settlements", getGroupSettlements);
router.delete("/:groupId/settlements/:settlementId", deleteSettlement);

export default router;