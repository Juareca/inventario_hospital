import Link from "next/link";

export default function MantenimientoNoEncontrado() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
      <h1 className="text-lg font-semibold text-slate-900">Mantenimiento no encontrado</h1>
      <p className="mt-1 text-sm text-slate-500">El registro no existe o fue eliminado.</p>
      <Link href="/mantenimientos" className="mt-4 inline-block text-sm font-medium text-teal-700 hover:underline">
        Ver todos los mantenimientos
      </Link>
    </div>
  );
}
