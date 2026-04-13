import { useEffect, useState } from "react";
import api from "../services/api";
import Modal from "../components/Modal";
import Navbar from "../components/Navbar";
import { useNotification } from "../hooks/useNotification";
import { validateDocumentType } from "../utils/validators";

export default function DocumentTypes() {
  const [types, setTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [errors, setErrors] = useState({});
  const [tab, setTab] = useState("activos");
  const [editItem, setEditItem] = useState(null);
  const [editName, setEditName] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { notify, confirm } = useNotification();

  const fetchTypes = async (which = tab) => {
    setLoading(true);
    try {
      const res = await api.get(`/tipo-documento/${which}`);
      setTypes(res.data || []);
    } catch (err) {
      console.error("Error fetching document types:", err);
      setTypes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTypes(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const v = validateDocumentType({ name });
    if (Object.keys(v).length) {
      setErrors(v);
      notify("error", "Corrige los errores del formulario", "Error");
      return;
    }
    try {
      await api.post("/tipo-documento", { name });
      setIsOpen(false);
      setName("");
      fetchTypes();
      notify("success", "Tipo creado", "Éxito");
    } catch (err) {
      console.error("Error creating document type:", err);
      notify("error", "Error al crear tipo de documento", "Error");
    }
  };

  const handleDisable = async (id) => {
    const ok = await confirm("¿Deshabilitar este tipo de documento?");
    if (!ok) return;
    try {
      await api.patch(`/tipo-documento/disable/${id}`);
      fetchTypes();
      notify("success", "Tipo deshabilitado", "Éxito");
    } catch (err) {
      console.error("Error disabling document type:", err);
      notify("error", "Error al deshabilitar tipo", "Error");
    }
  };

  const handleReactivate = async (id) => {
    const ok = await confirm("¿Reactivar este tipo de documento?");
    if (!ok) return;
    try {
      await api.patch(`/tipo-documento/reactivate/${id}`);
      fetchTypes("inactivos");
      notify("success", "Tipo reactivado", "Éxito");
    } catch (err) {
      console.error("Error reactivating document type:", err);
      notify("error", "Error al reactivar tipo", "Error");
    }
  };

  const openEdit = (item) => {
    setEditItem(item);
    setEditName(item.name || item.nombre || "");
    setErrors({});
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editItem) return;
    const v = validateDocumentType({ name: editName });
    if (Object.keys(v).length) {
      setErrors(v);
      notify("error", "Corrige los errores del formulario", "Error");
      return;
    }
    try {
      const id = editItem._id || editItem.id;
      await api.put(`/tipo-documento/${id}`, { name: editName });
      setIsEditOpen(false);
      setEditItem(null);
      setEditName("");
      fetchTypes(tab);
    } catch (err) {
      console.error("Error updating document type:", err);
      notify("error", "Error al actualizar tipo", "Error");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
        <Navbar />
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Tipos de documento</h2>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Crear tipo
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        <button
          className={`px-3 py-1 rounded ${tab === "activos" ? "bg-blue-600 text-white" : "bg-white"}`}
          onClick={() => setTab("activos")}
        >
          Activos
        </button>
        <button
          className={`px-3 py-1 rounded ${tab === "inactivos" ? "bg-blue-600 text-white" : "bg-white"}`}
          onClick={() => setTab("inactivos")}
        >
          Inactivos
        </button>
      </div>

      {loading ? (
        <div>Cargando...</div>
      ) : (
        <ul className="bg-white rounded shadow divide-y">
          {types.length === 0 && <li className="p-4 text-gray-500">No hay tipos</li>}
          {types.map((t, idx) => {
            const id = t._id || t.id || idx;
            return (
              <li key={id} className="p-4 flex justify-between items-center">
                <div>{t.name || t.nombre}</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEdit(t)}
                    className="px-3 py-1 border rounded hover:bg-gray-100"
                  >
                    Editar
                  </button>
                  {tab === "activos" ? (
                    <button
                      onClick={() => handleDisable(id)}
                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    >
                      Deshabilitar
                    </button>
                  ) : (
                    <button
                      onClick={() => handleReactivate(id)}
                      className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                      Reactivar
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Edit modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Editar tipo de documento">
        <form onSubmit={handleEditSubmit} className="space-y-3">
          <input
            value={editName}
            onChange={(e) => {
              setEditName(e.target.value);
              setErrors((p) => ({ ...p, name: "" }));
            }}
            required
            placeholder="Nombre"
            className="w-full p-2 border rounded"
          />
          {errors.name && <div className="text-red-600 text-sm">{errors.name}</div>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2">Cancelar</button>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Guardar</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Crear tipo de documento">
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((p) => ({ ...p, name: "" }));
            }}
            required
            placeholder="Nombre"
            className="w-full p-2 border rounded"
          />
          {errors.name && <div className="text-red-600 text-sm">{errors.name}</div>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2">Cancelar</button>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Crear</button>
          </div>
        </form>
      </Modal>
    </div>
    </div>
  );
}
