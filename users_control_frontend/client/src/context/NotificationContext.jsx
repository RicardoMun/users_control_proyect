import React, { createContext, useState, useCallback } from "react";
import Modal from "../components/Modal";

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState({ open: false, message: "", resolve: null, title: "Confirmar" });

  const notify = useCallback((type, message, title) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, type, message, title }]);
    // remove after 4s
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const confirm = useCallback((message, title = "Confirmar") => {
    return new Promise((resolve) => {
      setConfirmState({ open: true, message, resolve, title });
    });
  }, []);

  const handleConfirm = (ok) => {
    if (confirmState.resolve) confirmState.resolve(ok);
    setConfirmState({ open: false, message: "", resolve: null, title: "Confirmar" });
  };

  return (
    <NotificationContext.Provider value={{ notify, confirm }}>
      {children}

      {/* Toasts */}
      <div className="fixed right-4 top-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div key={t.id} className={`max-w-sm px-4 py-3 rounded shadow ${t.type === "error" ? "bg-red-600 text-white" : "bg-green-600 text-white"}`}>
            {t.title && <div className="font-semibold">{t.title}</div>}
            <div className="text-sm">{t.message}</div>
          </div>
        ))}
      </div>

      {/* Confirm modal */}
      <Modal isOpen={confirmState.open} onClose={() => handleConfirm(false)} title={confirmState.title}>
        <div className="mb-4">{confirmState.message}</div>
        <div className="flex justify-end gap-2">
          <button className="px-4 py-2" onClick={() => handleConfirm(false)}>Cancelar</button>
          <button className="bg-blue-600 text-white px-4 py-2 rounded" onClick={() => handleConfirm(true)}>Aceptar</button>
        </div>
      </Modal>
    </NotificationContext.Provider>
  );
}

export default NotificationContext;
