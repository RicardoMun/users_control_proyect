import express from "express";
import { UserController } from "../controllers/userController.js";
import { verifyToken, authorizeRole } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/", UserController.create);
router.get("/", UserController.getAll);
router.get("/activos", UserController.getActive);
router.get("/inactivos", UserController.getInactive);
router.put("/:id", UserController.update);
router.patch("/disable/:id", UserController.disable);
router.patch("/reactivate/:id", UserController.reactivate);

export default router;
