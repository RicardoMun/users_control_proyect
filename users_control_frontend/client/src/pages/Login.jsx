import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { isAuthenticated } from "../services/auth";
import { useNotification } from "../hooks/useNotification";
import { validateLogin } from "../utils/validators";


export default function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [errors, setErrors] = useState({});

  useEffect(() => {
    (async () => {
      if (await isAuthenticated()) {
        navigate("/dashboard", { replace: true });
      }
    })();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validateLogin({ correo, password });
    if (Object.keys(v).length) {
      setErrors(v);
      notify("error", "Corrige los errores del formulario", "Login fallido");
      return;
    }

    try {
      const res = await api.post("/auth/login", { correo, password });
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Login error:", err);
      const serverMsg =
        err.response?.data?.message ||
        err.response?.data ||
        err.message ||
        "Error desconocido";
      notify("error", serverMsg, "Login fallido");
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-2xl shadow-lg w-96"
      >
        <h1 className="text-2xl font-semibold text-center mb-6">
          Iniciar sesión
        </h1>
        <input
          type="email"
          placeholder="Correo electrónico"
          className="w-full p-2 mb-4 border rounded"
          value={correo}
          onChange={(e) => {
            setCorreo(e.target.value);
            setErrors((p) => ({ ...p, correo: "" }));
          }}
          required
        />
        {errors.correo && <div className="text-red-600 text-sm mb-2">{errors.correo}</div>}
        <input
          type="password"
          placeholder="Contraseña"
          className="w-full p-2 mb-4 border rounded"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setErrors((p) => ({ ...p, password: "" }));
          }}
          required
        />
        {errors.password && <div className="text-red-600 text-sm mb-2">{errors.password}</div>}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          Entrar
        </button>
      </form>
    </div>
  );
}
