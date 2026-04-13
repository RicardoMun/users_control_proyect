import Role from "../models/Role.js";

export const createRole = async (req, res) => {
  try {
    const { name } = req.body;

    const existing = await Role.findOne({ name: name.trim() });

    if (existing) {
      if (!existing.status) {
        return res.status(400).json({
          message:
            "El rol ya existe pero está inactivo. ¿Desea reactivarlo?",
        });
      }
      return res.status(400).json({ message: "El rol ya existe." });
    }

    const newRole = new Role({
      name
    });

    await newRole.save();

    res.status(201).json({ message: "Rol creado exitosamente", newRole });
  } catch (error) {
    res.status(500).json({ message: "Error al crear el rol", error });
  }
};

export const getActiveRoles = async (req, res) => {
  try {
    const roles = await Role.find({ status: true });
    res.json(roles);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener roles", error });
  }
};

export const getInactiveRoles = async (req, res) => {
  try {
    const roles = await Role.find({ status: false });
    res.json(roles);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener roles inactivos", error });
  }
};

export const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const updatedRole = await Role.findByIdAndUpdate(
      id,
      { name, updatedAt: Date.now() },
      { new: true }
    );

    if (!updatedRole)
      return res.status(404).json({ message: "Rol no encontrado" });

    res.json({ message: "Rol actualizado", updatedRole });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar el rol", error });
  }
};

export const disableRole = async (req, res) => {
  try {
    const { id } = req.params;

    const disabled = await Role.findByIdAndUpdate(
      id,
      { status: false, deletedAt: Date.now()},
      { new: true }
    );

    if (!disabled)
      return res.status(404).json({ message: "Rol no encontrado" });

    res.json({ message: "Rol inactivado correctamente", disabled });
  } catch (error) {
    res.status(500).json({ message: "Error al inactivar el rol", error });
  }
};

export const reactivateRole = async (req, res) => {
  try {
    const { id } = req.params;

    const reactivated = await Role.findByIdAndUpdate(
      id,
      { status: true, updatedAt: Date.now() },
      { new: true }
    );

    if (!reactivated)
      return res.status(404).json({ message: "Rol no encontrado" });

    res.json({ message: "Rol reactivado correctamente", reactivated });
  } catch (error) {
    res.status(500).json({ message: "Error al reactivar el rol", error });
  }
};
