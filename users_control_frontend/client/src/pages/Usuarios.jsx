import { useEffect, useState } from "react";
import api from "../services/api";
import Modal from "../components/Modal";
import Navbar from "../components/Navbar";
import { useNotification } from "../hooks/useNotification";
import { validateUserForm } from "../utils/validators";

export default function Usuarios() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [tab, setTab] = useState("activos");
  const [roles, setRoles] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [editItem, setEditItem] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [roleLoading, setRoleLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState(null);
  const { notify, confirm } = useNotification();

  const initialForm = {
    password: "",
    nombres: "",
    apellidos: "",
    tipoDocumento: "",
    numeroDocumento: "",
    genero: "Otro",
    correo: "",
    telefono: "",
    rol: "",
    fechaNacimiento: "",
  };

  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);
  const [formErrors, setFormErrors] = useState({});
  const [editErrors, setEditErrors] = useState({});

  // Fetch usuarios
  const fetchUsers = async (which = tab) => {
    setLoading(true);
    try {
      const res = await api.get(`/usuarios/${which}`);
      setUsers(res.data || []);
    } catch (err) {
      console.error("Error fetching users:", err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch roles y tipos de documento
  const fetchSelectOptions = async () => {
    try {
      const [rolesRes, typesRes] = await Promise.all([
        api.get("/roles/activos"),
        api.get("/tipo-documento/activos"),
      ]);
      setRoles(rolesRes.data || []);
      setDocumentTypes(typesRes.data || []);
    } catch (err) {
      console.error("Error fetching options:", err);
    }
  };

  useEffect(() => {
    fetchUsers(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  useEffect(() => {
    fetchSelectOptions();
  }, []);

  // Fetch current user role for permission check
  useEffect(() => {
    const fetchUserRole = async () => {
      try {
        const res = await api.get("/auth/me");
        // res.data should be the user object returned by /auth/me
        setUserRole(res.data?.rol?.name || res.data?.rol?.nombre || res.data?.rol || null);
        setCurrentUserId(res.data?._id || res.data?.id || null);
      } catch (err) {
        console.error("Error fetching user role:", err);
        setUserRole(null);
      } finally {
        setRoleLoading(false);
      }
    };

    fetchUserRole();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    // client-side validation
    const v = validateUserForm(form, { isEdit: false });
    if (Object.keys(v).length) {
      setFormErrors(v);
      notify("error", "Corrige los errores del formulario", "Error");
      return;
    }

    try {
      await api.post("/usuarios", form);
      setIsOpen(false);
      setForm(initialForm);
      setFormErrors({});
      fetchUsers(tab);
      notify("success", "Usuario creado", "Éxito");
    } catch (err) {
      console.error("Error creating user:", err);
      notify("error", "Error al crear el usuario", "Error");

    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editItem) return;
    // client-side validation for edit (password optional)
    const v = validateUserForm(editForm, { isEdit: true });
    if (Object.keys(v).length) {
      setEditErrors(v);
      notify("error", "Corrige los errores del formulario", "Error");
      return;
    }

    try {
      const id = editItem._id || editItem.id;
      await api.put(`/usuarios/${id}`, editForm);
      setIsEditOpen(false);
      setEditItem(null);
      setEditForm(initialForm);
      setEditErrors({});
      fetchUsers(tab);
      notify("success", "Usuario editado", "Éxito");
    } catch (err) {
      console.error("Error updating user:", err);
      notify("error", "Error al actualizar el usuario", "Error");

    }
  };

  const handleDisable = async (id) => {
    // Prevent disabling your own profile
    if (id && currentUserId && String(id) === String(currentUserId)) {
      notify("error", "No puedes deshabilitar tu propio perfil", "Acción no permitida");
      return;
    }
    const ok = await confirm("¿Deshabilitar este usuario?");
    if (!ok) return;
    try {
      await api.patch(`/usuarios/disable/${id}`);
      fetchUsers(tab);
      notify("success", "Usuario deshabilitado", "Éxito");
    } catch (err) {
      console.error("Error disabling user:", err);
      notify("error", "Error al deshabilitar usuario", "Error");

    }
  };

  const handleReactivate = async (id) => {
    const ok = await confirm("¿Habilitar este usuario?");
    if (!ok) return;
    try {
      await api.patch(`/usuarios/reactivate/${id}`);
      fetchUsers("inactivos");
      notify("success", "Usuario reactivado", "Éxito");
    } catch (err) {
      console.error("Error reactivating user:", err);
      notify("error", "Error al reactivar usuario", "Error");
    }
  };

  const openEdit = (item) => {
    setEditItem(item);
    setEditForm({
      password: item.password || "",
      nombres: item.nombres || "",
      apellidos: item.apellidos || "",
      tipoDocumento: item.tipoDocumento?._id || item.tipoDocumento || "",
      numeroDocumento: item.numeroDocumento || "",
      genero: item.genero || "Otro",
      correo: item.correo || "",
      telefono: item.telefono || "",
      rol: item.rol?._id || item.rol || "",
      fechaNacimiento: item.fechaNacimiento ? item.fechaNacimiento.split("T")[0] : "",
    });
    setEditErrors({});
    setIsEditOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="p-6">
        {roleLoading ? (
          <div className="text-center py-8">Cargando...</div>
        ) : userRole !== "SuperAdmin" ? (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            <p className="font-bold">Acceso denegado</p>
            <p>No tienes permiso para realizar acciones en usuarios. Solo los administradores pueden acceder a esta sección.</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold">Usuarios</h2>
              <button
                onClick={() => setIsOpen(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Crear usuario
              </button>
            </div>

        {/* Tabs */}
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
          <div>Cargando usuarios...</div>
        ) : (
          <div className="overflow-auto bg-white rounded shadow">
            <table className="w-full table-auto">
              <thead>
                <tr className="bg-gray-100 text-left text-sm">
                  <th className="px-4 py-2">Nombres</th>
                  <th className="px-4 py-2">Apellidos</th>
                  <th className="px-4 py-2">Correo</th>
                  <th className="px-4 py-2">Documento</th>
                  <th className="px-4 py-2">Rol</th>
                  <th className="px-4 py-2">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-2 text-gray-500 text-center">
                      No hay usuarios
                    </td>
                  </tr>
                )}
                {users.map((u) => {
                  const id = u._id || u.id;
                  const rolName = u.rol?.name || u.rol?.nombre || u.rol || "-";
                  const isSelf = id && currentUserId && String(id) === String(currentUserId);
                  return (
                    <tr key={id} className="border-t text-sm">
                      <td className="px-4 py-2">{u.nombres}</td>
                      <td className="px-4 py-2">{u.apellidos}</td>
                      <td className="px-4 py-2">{u.correo}</td>
                      <td className="px-4 py-2">{u.numeroDocumento}</td>
                      <td className="px-4 py-2">{rolName}</td>
                      <td className="px-4 py-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openEdit(u)}
                            className="px-3 py-1 border rounded hover:bg-gray-100 text-xs"
                          >
                            Editar
                          </button>
                          {tab === "activos" ? (
                            <button
                              onClick={() => handleDisable(id)}
                              disabled={isSelf}
                              title={isSelf ? "No puedes deshabilitar tu propio perfil" : undefined}
                              className={`px-3 py-1 text-white rounded text-xs ${isSelf ? "bg-gray-400 cursor-not-allowed opacity-60" : "bg-red-500 hover:bg-red-600"}`}
                            >
                              Deshabilitar
                            </button>
                          ) : (
                            <button
                              onClick={() => handleReactivate(id)}
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-xs"
                            >
                              Reactivar
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Create Modal */}
        <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Crear usuario">
          <form onSubmit={handleCreate} className="space-y-3 max-h-96 overflow-y-auto">
            <input
              type="text"
              value={form.nombres}
              onChange={(e) => {
                setForm({ ...form, nombres: e.target.value });
                setFormErrors((p) => ({ ...p, nombres: "" }));
              }}
              required
              placeholder="Nombres"
              className="w-full p-2 border rounded text-sm"
            />
            {formErrors.nombres && <div className="text-red-600 text-sm">{formErrors.nombres}</div>}
            <input
              type="text"
              value={form.apellidos}
              onChange={(e) => {
                setForm({ ...form, apellidos: e.target.value });
                setFormErrors((p) => ({ ...p, apellidos: "" }));
              }}
              required
              placeholder="Apellidos"
              className="w-full p-2 border rounded text-sm"
            />
            {formErrors.apellidos && <div className="text-red-600 text-sm">{formErrors.apellidos}</div>}
            <input
              type="email"
              value={form.correo}
              onChange={(e) => {
                setForm({ ...form, correo: e.target.value });
                setFormErrors((p) => ({ ...p, correo: "" }));
              }}
              required
              placeholder="Correo electrónico"
              className="w-full p-2 border rounded text-sm"
            />
            {formErrors.correo && <div className="text-red-600 text-sm">{formErrors.correo}</div>}
            <input
              type="password"
              value={form.password}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                setFormErrors((p) => ({ ...p, password: "" }));
              }}
              required
              placeholder="Contraseña"
              className="w-full p-2 border rounded text-sm"
            />
            {formErrors.password && <div className="text-red-600 text-sm">{formErrors.password}</div>}
            <select
              value={form.tipoDocumento}
              onChange={(e) => {
                setForm({ ...form, tipoDocumento: e.target.value });
                setFormErrors((p) => ({ ...p, tipoDocumento: "" }));
              }}
              required
              className="w-full p-2 border rounded text-sm"
            >
              <option value="">Seleccionar tipo de documento</option>
              {documentTypes.map((dt) => (
                <option key={dt._id || dt.id} value={dt._id || dt.id}>
                  {dt.name || dt.nombre}
                </option>
              ))}
            </select>
            {formErrors.tipoDocumento && <div className="text-red-600 text-sm">{formErrors.tipoDocumento}</div>}
            <input
              type="text"
              value={form.numeroDocumento}
              onChange={(e) => {
                setForm({ ...form, numeroDocumento: e.target.value });
                setFormErrors((p) => ({ ...p, numeroDocumento: "" }));
              }}
              required
              placeholder="Número de documento"
              className="w-full p-2 border rounded text-sm"
            />
            {formErrors.numeroDocumento && <div className="text-red-600 text-sm">{formErrors.numeroDocumento}</div>}
            <select
              value={form.genero}
              onChange={(e) => setForm({ ...form, genero: e.target.value })}
              className="w-full p-2 border rounded text-sm"
            >
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
            <input
              type="tel"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
              placeholder="Teléfono (opcional)"
              className="w-full p-2 border rounded text-sm"
            />
            <input
              type="date"
              value={form.fechaNacimiento}
              onChange={(e) => setForm({ ...form, fechaNacimiento: e.target.value })}
              placeholder="Fecha de nacimiento"
              className="w-full p-2 border rounded text-sm"
            />
            <select
              value={form.rol}
              onChange={(e) => {
                setForm({ ...form, rol: e.target.value });
                setFormErrors((p) => ({ ...p, rol: "" }));
              }}
              required
              className="w-full p-2 border rounded text-sm"
            >
              <option value="">Seleccionar rol</option>
              {roles.map((r) => (
                <option key={r._id || r.id} value={r._id || r.id}>
                  {r.name || r.nombre}
                </option>
              ))}
            </select>
            {formErrors.rol && <div className="text-red-600 text-sm">{formErrors.rol}</div>}
            <div className="flex justify-end gap-2 pt-3">
              <button type="button" onClick={() => setIsOpen(false)} className="px-4 py-2">
                Cancelar
              </button>
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                Crear
              </button>
            </div>
          </form>
        </Modal>

        {/* Edit Modal */}
        <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Editar usuario">
          <form onSubmit={handleEditSubmit} className="space-y-3 max-h-96 overflow-y-auto">
            <input
              type="text"
              value={editForm.nombres}
              onChange={(e) => {
                setEditForm({ ...editForm, nombres: e.target.value });
                setEditErrors((p) => ({ ...p, nombres: "" }));
              }}
              required
              placeholder="Nombres"
              className="w-full p-2 border rounded text-sm"
            />
            {editErrors.nombres && <div className="text-red-600 text-sm">{editErrors.nombres}</div>}
            <input
              type="text"
              value={editForm.apellidos}
              onChange={(e) => {
                setEditForm({ ...editForm, apellidos: e.target.value });
                setEditErrors((p) => ({ ...p, apellidos: "" }));
              }}
              required
              placeholder="Apellidos"
              className="w-full p-2 border rounded text-sm"
            />
            {editErrors.apellidos && <div className="text-red-600 text-sm">{editErrors.apellidos}</div>}
            <input
              type="email"
              value={editForm.correo}
              onChange={(e) => {
                setEditForm({ ...editForm, correo: e.target.value });
                setEditErrors((p) => ({ ...p, correo: "" }));
              }}
              required
              placeholder="Correo electrónico"
              className="w-full p-2 border rounded text-sm"
            />
            {editErrors.correo && <div className="text-red-600 text-sm">{editErrors.correo}</div>}
            <input
              type="password"
              value={editForm.password}
              onChange={(e) => {
                setEditForm({ ...editForm, password: e.target.value });
                setEditErrors((p) => ({ ...p, password: "" }));
              }}
              placeholder="Contraseña (dejar en blanco para no cambiar)"
              className="w-full p-2 border rounded text-sm"
            />
            {editErrors.password && <div className="text-red-600 text-sm">{editErrors.password}</div>}
            <select
              value={editForm.tipoDocumento}
              onChange={(e) => {
                setEditForm({ ...editForm, tipoDocumento: e.target.value });
                setEditErrors((p) => ({ ...p, tipoDocumento: "" }));
              }}
              required
              className="w-full p-2 border rounded text-sm"
            >
              <option value="">Seleccionar tipo de documento</option>
              {documentTypes.map((dt) => (
                <option key={dt._id || dt.id} value={dt._id || dt.id}>
                  {dt.name || dt.nombre}
                </option>
              ))}
            </select>
            {editErrors.tipoDocumento && <div className="text-red-600 text-sm">{editErrors.tipoDocumento}</div>}
            <input
              type="text"
              value={editForm.numeroDocumento}
              onChange={(e) => {
                setEditForm({ ...editForm, numeroDocumento: e.target.value });
                setEditErrors((p) => ({ ...p, numeroDocumento: "" }));
              }}
              required
              placeholder="Número de documento"
              className="w-full p-2 border rounded text-sm"
            />
            {editErrors.numeroDocumento && <div className="text-red-600 text-sm">{editErrors.numeroDocumento}</div>}
            <select
              value={editForm.genero}
              onChange={(e) => setEditForm({ ...editForm, genero: e.target.value })}
              className="w-full p-2 border rounded text-sm"
            >
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </select>
            <input
              type="tel"
              value={editForm.telefono}
              onChange={(e) => setEditForm({ ...editForm, telefono: e.target.value })}
              placeholder="Teléfono (opcional)"
              className="w-full p-2 border rounded text-sm"
            />
            <input
              type="date"
              value={editForm.fechaNacimiento}
              onChange={(e) => setEditForm({ ...editForm, fechaNacimiento: e.target.value })}
              placeholder="Fecha de nacimiento"
              className="w-full p-2 border rounded text-sm"
            />
            <select
              value={editForm.rol}
              onChange={(e) => {
                setEditForm({ ...editForm, rol: e.target.value });
                setEditErrors((p) => ({ ...p, rol: "" }));
              }}
              required
              className="w-full p-2 border rounded text-sm"
            >
              <option value="">Seleccionar rol</option>
              {roles.map((r) => (
                <option key={r._id || r.id} value={r._id || r.id}>
                  {r.name || r.nombre}
                </option>
              ))}
            </select>
            {editErrors.rol && <div className="text-red-600 text-sm">{editErrors.rol}</div>}
            <div className="flex justify-end gap-2 pt-3">
              <button type="button" onClick={() => setIsEditOpen(false)} className="px-4 py-2">
                Cancelar
              </button>
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                Guardar
              </button>
            </div>
          </form>
        </Modal>
          </>
        )}
      </div>
    </div>
  );
}
