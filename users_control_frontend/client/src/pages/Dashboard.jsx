import Navbar from "../components/Navbar";

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="p-6 flex flex-col items-center justify-center text-center mt-10">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-800 tracking-tight">
          Sistema de Administración
        </h1>

        <p className="mt-4 text-lg text-gray-600 max-w-2xl">
          Bienvenido al panel principal. Desde aquí podrás gestionar usuarios, roles
          y toda la información necesaria para tu sistema.
        </p>

        <div className="mt-8 bg-white shadow-md rounded-2xl p-6 md:p-8 w-full max-w-xl border border-gray-200">
          <p className="text-gray-700 text-base md:text-lg">
            Selecciona una opción del menú superior para comenzar.
          </p>
        </div>
      </div>
    </div>
  );
}
