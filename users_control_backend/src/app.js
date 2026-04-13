import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import userRoutes from "./routes/userRoutes.js";
import documentTypeRoutes from "./routes/documentTypeRoutes.js";
import roleRoutes from "./routes/roleRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { verifyToken, authorizeRole } from "./middlewares/authMiddleware.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Ruta principal de prueba
app.get("/", (req, res) => {
  res.send("Servidor funcionando correctamente");
});

// Rutas
app.use("/api/auth", authRoutes);

app.use("/api/usuarios", verifyToken, authorizeRole("SuperAdmin"), userRoutes);
app.use("/api/roles", roleRoutes)
app.use("/api/tipo-documento", documentTypeRoutes);

export default app;
