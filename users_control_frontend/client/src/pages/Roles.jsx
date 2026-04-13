import { useEffect, useState } from "react";
import api from "../services/api";
import Modal from "../components/Modal";
import Navbar from "../components/Navbar";
import { useNotification } from "../hooks/useNotification";
import { validateRole } from "../utils/validators";

export default function Roles() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [errors, setErrors] = useState({});
  const [tab, setTab] = useState("activos");
  const [editItem, setEditItem] = useState(null);
  const [editName, setEditName] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { notify, confirm } = useNotification();

  const fetchRoles = async (which = tab) => {
    setLoading(true);
    try {
      const res = await api.get(`/roles/${which}`);
      setRoles(res.data || []);
    } catch (err) {
      console.error("Error fetching roles:", err);
      setRoles([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // fetch when tab changes (or on mount since tab default is 'activos')
    fetchRoles(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const v = validateRole({ name });
    if (Object.keys(v).length) {
      setErrors(v);
      notify("error", "Corrige los errores del formulario", "Error");
      return;
    }
    try {
      await api.post("/roles", { name });
      setIsOpen(false);
      setName("");
      fetchRoles();
      notify("success", "Rol creado", "Éxito");
    } catch (err) {
      console.error("Error creating role:", err);
      notify("error", "Error al crear rol", "Error");
    }
  };

  const handleDisable = async (id) => {
    const ok = await confirm("¿Deshabilitar este rol?");
    if (!ok) return;
    try {
      await api.patch(`/roles/disable/${id}`);
      fetchRoles();
      notify("success", "Rol deshabilitado", "Éxito");
    } catch (err) {
      console.error("Error disabling role:", err);
      notify("error", "Error al deshabilitar rol", "Error");
    }
  };

  const handleReactivate = async (id) => {
    const ok = await confirm("¿Reactivar este rol?");
    if (!ok) return;
    try {
      await api.patch(`/roles/reactivate/${id}`);
      fetchRoles("inactivos");
      notify("success", "Rol reactivado", "Éxito");
    } catch (err) {
      console.error("Error reactivating role:", err);
      notify("error", "Error al reactivar rol", "Error");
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
    const v = validateRole({ name: editName });
    if (Object.keys(v).length) {
      setErrors(v);
      notify("error", "Corrige los errores del formulario", "Error");
      return;
    }
    try {
      const id = editItem._id || editItem.id;
      await api.put(`/roles/${id}`, { name: editName });
      setIsEditOpen(false);
      setEditItem(null);
      setEditName("");
      fetchRoles(tab);
      notify("success", "Rol actualizado", "Éxito");
    } catch (err) {
      console.error("Error updating role:", err);
      notify("error", "Error al actualizar el rol", "Error");

    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
        <Navbar />
    <div className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-semibold">Roles</h2>
        <button
          onClick={() => setIsOpen(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Crear rol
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
        <div>Cargando roles...</div>
      ) : (
        <div className="bg-white rounded shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-200 border-b">
              <tr>
                <th className="px-4 py-3 text-left font-semibold">Nombre</th>
                <th className="px-4 py-3 text-left font-semibold">Creado por</th>
                <th className="px-4 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {roles.length === 0 ? (
                <tr>
                  <td colSpan="3" className="p-4 text-center text-gray-500">No hay roles</td>
                </tr>
              ) : (
                roles.map((r, idx) => {
                  const id = r._id || r.id || idx;
                  const createdBy = r.createdBy?.name || r.createdBy?.nombre || r.createdBy || 'N/A';
                  return (
                    <tr key={id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3">{r.name || r.nombre}</td>
                      <td className="px-4 py-3">{createdBy}</td>
                      <td className="px-4 py-3 flex justify-end gap-2">
                        <button
                          onClick={() => openEdit(r)}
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
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit modal */}
      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Editar rol">
        <form onSubmit={handleEditSubmit} className="space-y-3">
          <input
            value={editName}
            onChange={(e) => {
              setEditName(e.target.value);
              setErrors((p) => ({ ...p, name: "" }));
            }}
            required
            placeholder="Nombre del rol"
            className="w-full p-2 border rounded"
          />
          {errors.name && <div className="text-red-600 text-sm">{errors.name}</div>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2">Cancelar</button>
            <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Guardar</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Crear rol">
        <form onSubmit={handleCreate} className="space-y-3">
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((p) => ({ ...p, name: "" }));
            }}
            required
            placeholder="Nombre del rol"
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
