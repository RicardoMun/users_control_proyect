import DocumentType from "../models/DocumentType.js";

export const createDocumentType = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "El nombre del documento es requerido" });
    }

    const existing = await DocumentType.findOne({ name: name.trim().toLowerCase() });

    if (existing) {
      if (!existing.status) {
        return res.status(400).json({
          message:
            "El tipo de documento ya existe pero está inactivo. ¿Desea reactivarlo?",
        });
      }
      return res.status(400).json({ message: "El tipo de documento ya existe." });
    }

    const newDocType = new DocumentType({ name: name.trim() });
    await newDocType.save();

    res.status(201).json({ message: "Tipo de documento creado", newDocType });
  } catch (error) {
    console.error("Error al crear tipo de documento:", error);
    res.status(500).json({ message: "Error al crear tipo de documento", error: error.message });
  }
};


export const getActiveDocumentTypes = async (req, res) => {
  
    try {
        const docs = await DocumentType.find({ status: true });
        res.json(docs);
    } catch (error) {
        res.status(500).json({ message: "Error al obtener tipos de documentos activos", error });
    }
    
};

export const getInactiveDocumentTypes = async (req, res) => {
  const docs = await DocumentType.find({ status: false });
  res.json(docs);
};

export const updateDocumentType = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;

    const updated = await DocumentType.findByIdAndUpdate(
      id,
      { name, updatedAt: Date.now() },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar tipo de documento", error });
  }
};

export const disableDocumentType = async (req, res) => {
  try {
    const { id } = req.params;

    const disabled = await DocumentType.findByIdAndUpdate(
      id,
      { status: false, deletedAt: Date.now() },
      { new: true }
    );
    res.json({ message: "Tipo de documento inactivado", disabled });
  } catch (error) {
    res.status(500).json({ message: "Error al inactivar tipo de documento", error });
  }
};


export const reactivateDocumentType = async (req, res) => {
  try {
    const { id } = req.params;

    const reactivated = await DocumentType.findByIdAndUpdate(
      id,
      { status: true, updatedAt: Date.now() },
      { new: true }
    );
    res.json({ message: "Tipo de documento reactivado", reactivated });
  } catch (error) {
    res.status(500).json({ message: "Error al reactivar tipo de documento", error });
  }
};
