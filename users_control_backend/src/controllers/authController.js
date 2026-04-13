import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import DocumentType from "../models/DocumentType.js";
import Role from "../models/Role.js";
import dotenv from "dotenv";
import { encryptPassword, decryptPassword } from "../utils/encryption.js";

dotenv.config();

// Registro
export const register = async (req, res) => {
  try {
    const {
      nombres,
      apellidos,
      tipoDocumento,
      numeroDocumento,
      genero,
      correo,
      telefono,
      rol,
      fechaNacimiento,
      foto,
      status,
      password,
    } = req.body;

    const existingUser = await User.findOne({ correo });
    if (existingUser)
      return res.status(400).json({ message: "El usuario ya está registrado" });

    const docType = await DocumentType.findOne({ name: tipoDocumento, status: true });
    if (!docType)
      return res.status(400).json({ message: "Tipo de documento no encontrado o inactivo" });
    
    const roleDoc = await Role.findOne({ name: rol, status: true });
    if (!roleDoc)
      return res.status(400).json({ message: "Rol no encontrado o inactivo" });
    
    const hashedPassword = encryptPassword(password);

    const newUser = new User({
      nombres,
      apellidos,
      tipoDocumento: docType._id,
      numeroDocumento,
      genero,
      correo,
      telefono,
      rol: roleDoc._id,
      fechaNacimiento,
      foto,
      status,
      password: hashedPassword,
    });

    await newUser.save();

    res.status(201).json({ message: "Usuario registrado exitosamente" });
  } catch (error) {
    res.status(500).json({ message: "Error en el registro", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { correo, password } = req.body;

    const user = await User.findOne({ correo, status: true }).populate("rol");
    if (!user) return res.status(400).json({ message: "Usuario no encontrado o inactivo" });

    const decryptedPassword = decryptPassword(user.password);

    if (decryptedPassword !== password) {
      return res.status(400).json({ message: "Contraseña incorrecta" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        rol: user.rol?.name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      message: "Inicio de sesión exitoso",
      token,
      user: {
        id: user._id,
        name: `${user.nombres}`,
        email: user.correo,
        role: user.rol.name,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Error en el login", error });
  }
};

export const me = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Token inválido" });

    const user = await User.findById(userId)
      .select("nombres apellidos tipoDocumento numeroDocumento correo rol status")
      .populate({ path: "tipoDocumento", select: "name" })
      .populate({ path: "rol", select: "name" });

    if (!user) return res.status(404).json({ message: "Usuario no encontrado" });

    res.json({
      id: user._id,
      nombres: user.nombres,
      apellidos: user.apellidos,
      tipoDocumento: user.tipoDocumento ? user.tipoDocumento.name : null,
      numeroDocumento: user.numeroDocumento,
      correo: user.correo,
      rol: user.rol ? user.rol.name : null,
      status: user.status,
    });
  } catch (error) {
    console.error("Error en /auth/me:", error);
    res.status(500).json({ message: "Error al obtener usuario", error: error.message });
  }
};