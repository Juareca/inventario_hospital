import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { listarMantenimientos } from "@/lib/store";
import { formatoFecha, formatoMoneda } from "@/lib/format";
import { EncabezadoPagina, Esqueleto, EstadoBadge, IconoEquipo, TipoMantenimientoBadge } from "@/components/ui";

export const metadata: Metadata = { title: "Mantenimientos" };

export default function MantenimientosPage() {
  return (
    <>
      <EncabezadoPagina
        titulo="Historial de mantenimientos"
        descripcion="Todas las intervenciones registradas, de la más reciente a la más antigua. Para registrar una nueva, abre el equipo correspondiente."
      />
      <Suspense fallback={<Esqueleto filas={10} />}>
        <Historial />
      </Suspense>
    </>
  );
}

async function Historial() {
  const registros = await listarMantenimientos();
  if (registros.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Aún no hay mantenimientos registrados</h2>
        <p className="mt-1 text-sm text-slate-500">Se registran desde la ficha de cada equipo.</p>
        <Link href="/equipos" className="mt-4 inline-block text-sm font-medium text-teal-700 hover:underline">
          Ir a equipos
        </Link>
      </div>
    );
  }
  return (
    <>
      {/* Móvil y tablet: tarjetas */}
      <ul className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:hidden">
        {registros.map((m) => (
          <li key={m.id} className="px-4 py-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <time className="text-sm font-semibold text-slate-900">{formatoFecha(m.fecha)}</time>
              <TipoMantenimientoBadge tipo={m.tipo} />
              <span className="ml-auto">
                <EstadoBadge estado={m.estadoResultante} />
              </span>
            </div>
            <Link
              href={`/equipos/${m.equipo.id}`}
              className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-900 hover:text-teal-700"
            >
              <IconoEquipo tipo={m.equipo.tipo} className="size-4 shrink-0 text-slate-400" />
              <span className="truncate">
                {m.equipo.marca} {m.equipo.modelo}
              </span>
              <span className="shrink-0 font-mono text-xs font-normal text-slate-500">{m.equipo.codigoInventario}</span>
            </Link>
            <p className="mt-1 text-sm text-slate-600">{m.descripcion}</p>
            <p className="mt-1 flex gap-2 text-xs text-slate-500">
              <span>
                {m.tecnico}
                {m.costo != null && ` · ${formatoMoneda(m.costo)}`}
              </span>
              <Link href={`/mantenimientos/${m.id}/editar`} className="ml-auto font-medium text-teal-700 hover:underline">
                Editar
              </Link>
            </p>
          </li>
        ))}
      </ul>

      {/* Escritorio: tabla */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm xl:block">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-2.5 font-medium">Fecha</th>
            <th className="px-4 py-2.5 font-medium">Equipo</th>
            <th className="px-4 py-2.5 font-medium">Tipo</th>
            <th className="px-4 py-2.5 font-medium">Trabajo realizado</th>
            <th className="px-4 py-2.5 font-medium">Técnico</th>
            <th className="px-4 py-2.5 text-right font-medium">Costo</th>
            <th className="px-4 py-2.5 font-medium">Resultado</th>
            <th className="px-4 py-2.5">
              <span className="sr-only">Acciones</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {registros.map((m) => (
            <tr key={m.id} className="align-top hover:bg-slate-50">
              <td className="whitespace-nowrap px-4 py-3 text-slate-700">{formatoFecha(m.fecha)}</td>
              <td className="px-4 py-3">
                <Link href={`/equipos/${m.equipo.id}`} className="flex items-center gap-2 text-slate-900 hover:text-teal-700">
                  <IconoEquipo tipo={m.equipo.tipo} className="size-4 shrink-0 text-slate-400" />
                  <span>
                    <span className="block whitespace-nowrap font-medium">
                      {m.equipo.marca} {m.equipo.modelo}
                    </span>
                    <span className="block font-mono text-xs text-slate-500">{m.equipo.codigoInventario}</span>
                  </span>
                </Link>
              </td>
              <td className="px-4 py-3">
                <TipoMantenimientoBadge tipo={m.tipo} />
              </td>
              <td className="min-w-64 px-4 py-3 text-slate-700">{m.descripcion}</td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-700">{m.tecnico}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums text-slate-700">{formatoMoneda(m.costo)}</td>
              <td className="px-4 py-3">
                <EstadoBadge estado={m.estadoResultante} />
              </td>
              <td className="px-4 py-3 text-right">
                <Link href={`/mantenimientos/${m.id}/editar`} className="text-xs font-medium text-teal-700 hover:underline">
                  Editar
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
