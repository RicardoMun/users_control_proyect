import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const menuRef = useRef(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="bg-blue-600 text-white p-3 flex items-center justify-between relative z-20">
      
      <div className="flex items-center gap-6">

        <div ref={menuRef} className="relative">
          <div
            className="cursor-pointer hover:bg-blue-700 px-3 py-1 rounded flex items-center gap-1"
            onClick={() => setOpen(!open)}
          >
            <span>Sistema</span>

            <span className={`transition-transform ${open ? "rotate-180" : ""}`}>
              ▼
            </span>
          </div>

          {open && (
            <div className="absolute left-0 top-full mt-1 bg-blue-700 rounded shadow-lg z-30 w-40">
              <Link
                to="/tipo-documento"
                className="block px-4 py-2 hover:bg-blue-800"
                onClick={() => setOpen(false)}
              >
                Tipo de documento
              </Link>

              <Link
                to="/roles"
                className="block px-4 py-2 hover:bg-blue-800"
                onClick={() => setOpen(false)}
              >
                Roles
              </Link>

              <Link
                to="/usuarios"
                className="block px-4 py-2 hover:bg-blue-800"
                onClick={() => setOpen(false)}
              >
                Usuarios
              </Link>
            </div>
          )}
        </div>

        <Link to="/dashboard" className="hover:bg-blue-700 px-3 py-1 rounded">
          Dashboard
        </Link>
      </div>

      <div
        className="cursor-pointer hover:bg-blue-700 px-3 py-1 rounded"
        onClick={handleLogout}
      >
        Cerrar sesión
      </div>
    </nav>
  );
}
