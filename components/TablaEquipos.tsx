"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatoFecha } from "@/lib/format";
import { AREAS, ESTADOS, type EquipoConResumen } from "@/lib/types";
import { EstadoBadge, IconoEquipo, claseBotonPrimario, claseInput } from "./ui";

export function TablaEquipos({ equipos, hoy }: { equipos: EquipoConResumen[]; hoy: string }) {
  const [busqueda, setBusqueda] = useState("");
  const [tipo, setTipo] = useState("");
  const [estado, setEstado] = useState("");
  const [area, setArea] = useState("");

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return equipos.filter(
      (e) =>
        (!tipo || e.tipo === tipo) &&
        (!estado || e.estado === estado) &&
        (!area || e.area === area) &&
        (!q ||
          [e.codigoInventario, e.marca, e.modelo, e.numeroSerie, e.responsable, e.ubicacion, e.specs.direccionIP ?? ""]
            .join(" ")
            .toLowerCase()
            .includes(q)),
    );
  }, [equipos, busqueda, tipo, estado, area]);

  const hayFiltros = busqueda || tipo || estado || area;

  if (equipos.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-teal-50 text-teal-700">
          <IconoEquipo tipo="computadora" className="size-6" />
        </span>
        <h2 className="mt-3 text-base font-semibold text-slate-900">Aún no hay equipos registrados</h2>
        <p className="mt-1 text-sm text-slate-500">Registra la primera computadora o impresora del inventario.</p>
        <Link href="/equipos/nuevo" className={`${claseBotonPrimario} mt-5`}>
          + Registrar equipo
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="grid grid-cols-2 gap-3 border-b border-slate-100 p-3 sm:grid-cols-3 sm:p-4 xl:grid-cols-[2fr_1fr_1fr_1fr]">
        <input
          type="search"
          placeholder="Buscar código, marca, serie, IP…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          className={`${claseInput} col-span-2 sm:col-span-3 xl:col-span-1`}
          aria-label="Buscar equipos"
        />
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} className={claseInput} aria-label="Tipo">
          <option value="">Todos los tipos</option>
          <option value="computadora">Computadoras</option>
          <option value="impresora">Impresoras</option>
        </select>
        <select value={estado} onChange={(e) => setEstado(e.target.value)} className={claseInput} aria-label="Estado">
          <option value="">Todos los estados</option>
          {Object.entries(ESTADOS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <select
          value={area}
          onChange={(e) => setArea(e.target.value)}
          className={`${claseInput} col-span-2 sm:col-span-1`}
          aria-label="Área"
        >
          <option value="">Todas las áreas</option>
          {AREAS.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </div>

      <div className="flex items-center justify-between px-4 py-2 text-xs text-slate-500">
        <span>
          {filtrados.length} de {equipos.length} equipos
        </span>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => {
              setBusqueda("");
              setTipo("");
              setEstado("");
              setArea("");
            }}
            className="font-medium text-teal-700 hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Móvil y tablet: tarjetas */}
      <ul className="divide-y divide-slate-100 border-t border-slate-100 lg:hidden">
        {filtrados.map((e) => {
          const vencido = e.proximoMantenimiento && e.proximoMantenimiento < hoy;
          return (
            <li key={e.id}>
              <Link href={`/equipos/${e.id}`} className="flex gap-3 px-3 py-3 active:bg-slate-50 sm:px-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                  <IconoEquipo tipo={e.tipo} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-start justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-slate-900">
                        {e.marca} {e.modelo}
                      </span>
                      <span className="block font-mono text-xs text-slate-500">{e.codigoInventario}</span>
                    </span>
                    <EstadoBadge estado={e.estado} />
                  </span>
                  <span className="mt-1.5 block truncate text-sm text-slate-600">
                    {e.area} · {e.ubicacion}
                  </span>
                  <span className="mt-0.5 flex flex-wrap justify-between gap-x-3 text-xs text-slate-500">
                    <span className="truncate">{e.responsable}</span>
                    <span className={vencido ? "font-medium text-red-600" : undefined}>
                      Próx.: {formatoFecha(e.proximoMantenimiento)}
                      {vencido && " (vencido)"}
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
        {filtrados.length === 0 && (
          <li className="px-4 py-10 text-center text-sm text-slate-500">Ningún equipo coincide con los filtros.</li>
        )}
      </ul>

      {/* Escritorio: tabla */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full text-left text-sm">
          <thead className="border-y border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-2.5 font-medium">Equipo</th>
              <th className="px-4 py-2.5 font-medium">Área / ubicación</th>
              <th className="px-4 py-2.5 font-medium">Responsable</th>
              <th className="px-4 py-2.5 font-medium">Estado</th>
              <th className="px-4 py-2.5 font-medium">Próx. mantenimiento</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtrados.map((e) => {
              const vencido = e.proximoMantenimiento && e.proximoMantenimiento < hoy;
              return (
                <tr key={e.id} className="group hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={`/equipos/${e.id}`} className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600 group-hover:bg-teal-50 group-hover:text-teal-700">
                        <IconoEquipo tipo={e.tipo} />
                      </span>
                      <span>
                        <span className="block font-medium text-slate-900 group-hover:text-teal-700">
                          {e.marca} {e.modelo}
                        </span>
                        <span className="block font-mono text-xs text-slate-500">{e.codigoInventario}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className="block text-slate-900">{e.area}</span>
                    <span className="block text-xs text-slate-500">{e.ubicacion}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{e.responsable}</td>
                  <td className="px-4 py-3">
                    <EstadoBadge estado={e.estado} />
                  </td>
                  <td className={`whitespace-nowrap px-4 py-3 ${vencido ? "font-medium text-red-600" : "text-slate-700"}`}>
                    {formatoFecha(e.proximoMantenimiento)}
                    {vencido && <span className="ml-1 text-xs">(vencido)</span>}
                  </td>
                </tr>
              );
            })}
            {filtrados.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  Ningún equipo coincide con los filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
