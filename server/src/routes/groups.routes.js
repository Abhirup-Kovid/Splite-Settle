import { Router } from "express";
import { requiredAuth } from "../middleware/auth.middleware.js";
import {
  createGroup,
  getUserGroups,
  getGroupById,
  addMember,
  deleteGroup,

} from "../controllers/groups.controller.js";

const router = Router();

router.use(requiredAuth);

router.post("/", createGroup);
router.get("/", getUserGroups);
router.get("/:groupId", getGroupById);
router.post("/:groupId/members", addMember);
router.delete("/:groupId", deleteGroup);

export default router;