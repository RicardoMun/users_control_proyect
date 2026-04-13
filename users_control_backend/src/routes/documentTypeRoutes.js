import express from "express";
import {
  createDocumentType,
  getActiveDocumentTypes,
  getInactiveDocumentTypes,
  updateDocumentType,
  disableDocumentType,
  reactivateDocumentType,
} from "../controllers/DocumentTypeController.js";
import { verifyToken, authorizeRole } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.post("/crear-documento", createDocumentType);
router.get("/activos", getActiveDocumentTypes);
router.get("/inactivos", getInactiveDocumentTypes);
router.put("/:id", updateDocumentType);
router.patch("/disable/:id", disableDocumentType);
router.patch("/reactivate/:id", reactivateDocumentType);

export default router;
