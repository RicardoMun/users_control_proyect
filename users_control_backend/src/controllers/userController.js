import mongoose from "mongoose";
import User from "../models/user.js";
import DocumentType from "../models/DocumentType.js";
import Role from "../models/Role.js";
import { encryptPassword } from "../utils/encryption.js";

export const UserController = {
  async create(req, res) {
    try {
      const data = req.body;
      if (!data.nombres || !data.apellidos) return res.status(400).json({ message: "Nombres y apellidos son obligatorios" });
      if (!data.correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.correo)) return res.status(400).json({ message: "Correo inválido" });
      if (!data.password) return res.status(400).json({ message: "Password es obligatorio" });

      data.password = encryptPassword(data.password);
      data.correo = data.correo.toLowerCase();

      const user = await User.create(data);
      res.status(201).json({ message: "Usuario creado con éxito", user });
    } catch (error) {
      console.error(error);
      if (error.code === 11000) return res.status(400).json({ message: "Usuario duplicado", error: error.keyValue });
      res.status(500).json({ message: "Error al crear usuario", error: error.message });
    }
  },

  async getAll(req, res) {
    try {
      const users = await User.find()
        .populate({ path: "tipoDocumento", select: "name" })
        .populate({ path: "rol", select: "name" });

      const formatted = users.map((u) => ({
        id: u._id,
        nombres: u.nombres,
        apellidos: u.apellidos,
        tipoDocumento: u.tipoDocumento ? u.tipoDocumento.name : null,
        numeroDocumento: u.numeroDocumento,
        correo: u.correo,
        rol: u.rol ? u.rol.name : null,
        status: u.status,
      }));

      res.json(formatted);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error al obtener usuarios", error: error.message });
    }
  },

  async getActive(req, res) {
    try {
      const users = await User.find({ status: true })
        .populate({ path: "tipoDocumento", select: "name" })
        .populate({ path: "rol", select: "name" });

      const formatted = users.map((u) => ({
        id: u._id,
        nombres: u.nombres,
        apellidos: u.apellidos,
        tipoDocumento: u.tipoDocumento ? u.tipoDocumento.name : null,
        numeroDocumento: u.numeroDocumento,
        correo: u.correo,
        rol: u.rol ? u.rol.name : null,
        status: u.status,
      }));

      res.json(formatted);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error al obtener usuarios activos", error: error.message });
    }
  },

  async getInactive(req, res) {
    try {
      const users = await User.find({ status: false })
        .populate({ path: "tipoDocumento", select: "name" })
        .populate({ path: "rol", select: "name" });

      const formatted = users.map((u) => ({
        id: u._id,
        nombres: u.nombres,
        apellidos: u.apellidos,
        tipoDocumento: u.tipoDocumento ? u.tipoDocumento.name : null,
        numeroDocumento: u.numeroDocumento,
        correo: u.correo,
        rol: u.rol ? u.rol.name : null,
        status: u.status,
      }));

      res.json(formatted);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Error al obtener usuarios inactivos", error: error.message });
    }
  },

  async update(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: "ID inválido" });

      if (updates.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updates.correo)) return res.status(400).json({ message: "Correo inválido" });
      if (updates.numeroDocumento && !/^\d+$/.test(String(updates.numeroDocumento))) return res.status(400).json({ message: "Numero de documento debe ser numérico" });

      if (updates.password) updates.password = encryptPassword(updates.password);
      if (updates.correo) updates.correo = updates.correo.toLowerCase();

      if (updates.tipoDocumento && !mongoose.Types.ObjectId.isValid(updates.tipoDocumento)) {
        const docType = await DocumentType.findOne({ name: String(updates.tipoDocumento).trim(), status: true });
        if (!docType) return res.status(400).json({ message: "Tipo de documento no encontrado" });
        updates.tipoDocumento = docType._id;
      }
      if (updates.rol && !mongoose.Types.ObjectId.isValid(updates.rol)) {
        const roleDoc = await Role.findOne({ name: String(updates.rol).trim(), status: true });
        if (!roleDoc) return res.status(400).json({ message: "Rol no encontrado" });
        updates.rol = roleDoc._id;
      }

      const updated = await User.findByIdAndUpdate(id, { ...updates, updatedAt: Date.now() }, { new: true })
        .populate({ path: "tipoDocumento", select: "name" })
        .populate({ path: "rol", select: "name" });

      if (!updated) return res.status(404).json({ message: "Usuario no encontrado" });

      res.json({ message: "Usuario actualizado", user: updated });
    } catch (error) {
      console.error("Error al actualizar usuario:", error);
      if (error.code === 11000) return res.status(400).json({ message: "Dato duplicado", error: error.keyValue });
      res.status(500).json({ message: "Error al actualizar usuario", error: error.message });
    }
  },

  async disable(req, res) {
    try {
      const { id } = req.params;
      if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: "ID inválido" });

      const updated = await User.findByIdAndUpdate(id, { status: false, deletedAt: Date.now(), updatedAt: Date.now() }, { new: true })
        .populate({ path: "tipoDocumento", select: "name" })
        .populate({ path: "rol", select: "name" });

      if (!updated) return res.status(404).json({ message: "Usuario no encontrado" });
      res.json({ message: "Usuario inactivado", user: updated });
    } catch (error) {
      console.error("Error al inactivar usuario:", error);
      res.status(500).json({ message: "Error al inactivar usuario", error: error.message });
    }
  },

  async reactivate(req, res) {
    try {
      const { id } = req.params;
      if (!id || !mongoose.Types.ObjectId.isValid(id)) return res.status(400).json({ message: "ID inválido" });

      const updated = await User.findByIdAndUpdate(id, { status: true, deletedAt: null, updatedAt: Date.now() }, { new: true })
        .populate({ path: "tipoDocumento", select: "name" })
        .populate({ path: "rol", select: "name" });

      if (!updated) return res.status(404).json({ message: "Usuario no encontrado" });
      res.json({ message: "Usuario reactivado", user: updated });
    } catch (error) {
      console.error("Error al reactivar usuario:", error);
      res.status(500).json({ message: "Error al reactivar usuario", error: error.message });
    }
  },
};
