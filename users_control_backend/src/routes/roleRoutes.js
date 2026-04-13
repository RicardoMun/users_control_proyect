import express from "express";
import {
  createRole,
  getActiveRoles,
  getInactiveRoles,
  updateRole,
  disableRole,
  reactivateRole,
} from "../controllers/roleController.js";

const router = express.Router();

router.post("/", createRole);
router.get("/activos", getActiveRoles);
router.get("/inactivos", getInactiveRoles);
router.put("/:id", updateRole);
router.patch("/disable/:id", disableRole);
router.patch("/reactivate/:id", reactivateRole);

export default router;
