import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hoyISO, obtenerEquipo } from "@/lib/store";
import { formatoFecha, formatoMoneda } from "@/lib/format";
import type { Equipo } from "@/lib/types";
import { FormMantenimiento } from "@/components/FormMantenimiento";
import {
  Esqueleto,
  EstadoBadge,
  IconoEquipo,
  Tarjeta,
  TipoMantenimientoBadge,
  claseBotonSecundario,
} from "@/components/ui";

export default function EquipoPage({ params }: PageProps<"/equipos/[id]">) {
  return (
    <>
      <Link href="/equipos" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-700">
        ← Volver a equipos
      </Link>
      <Suspense fallback={<Esqueleto filas={10} />}>
        <Detalle params={params} />
      </Suspense>
    </>
  );
}

async function Detalle({ params }: { params: PageProps<"/equipos/[id]">["params"] }) {
  const { id } = await params;
  const datos = await obtenerEquipo(id);
  if (!datos) notFound();
  const { equipo, historial } = datos;
  const hoy = hoyISO();
  const costoTotal = historial.reduce((s, m) => s + (m.costo ?? 0), 0);
  const garantiaVigente = equipo.garantiaHasta && equipo.garantiaHasta >= hoy;
  const vencido = equipo.proximoMantenimiento && equipo.proximoMantenimiento < hoy;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start gap-3 sm:gap-4">
        <span className="grid size-12 shrink-0 sm:size-14 place-items-center rounded-xl bg-teal-700 text-white shadow-sm">
          <IconoEquipo tipo={equipo.tipo} className="size-6 sm:size-7" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-sm text-slate-500">{equipo.codigoInventario}</p>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
            {equipo.marca} {equipo.modelo}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {equipo.area} — {equipo.ubicacion}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <EstadoBadge estado={equipo.estado} />
          <Link href={`/equipos/${equipo.id}/editar`} className={claseBotonSecundario}>
            Editar equipo
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Dato titulo="Último mantenimiento" valor={formatoFecha(equipo.ultimoMantenimiento)} />
        <Dato
          titulo="Próximo mantenimiento"
          valor={formatoFecha(equipo.proximoMantenimiento)}
          clase={vencido ? "text-red-600" : undefined}
          nota={vencido ? "Vencido" : undefined}
        />
        <Dato titulo="Intervenciones" valor={String(equipo.totalMantenimientos)} />
        <Dato titulo="Costo acumulado" valor={formatoMoneda(costoTotal)} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-1">
          <Tarjeta titulo="Ficha técnica">
            <dl className="divide-y divide-slate-100 text-sm">
              <Fila k="Tipo" v={<span className="capitalize">{equipo.tipo}</span>} />
              <Fila k="N.º de serie" v={<span className="font-mono">{equipo.numeroSerie}</span>} />
              <Especificaciones equipo={equipo} />
              <Fila k="Responsable" v={equipo.responsable} />
              <Fila k="Adquisición" v={formatoFecha(equipo.fechaAdquisicion)} />
              <Fila
                k="Garantía"
                v={
                  equipo.garantiaHasta ? (
                    <span className={garantiaVigente ? "text-emerald-700" : "text-slate-500"}>
                      {garantiaVigente ? "Vigente hasta " : "Venció el "}
                      {formatoFecha(equipo.garantiaHasta)}
                    </span>
                  ) : (
                    "Sin garantía"
                  )
                }
              />
            </dl>
            {equipo.notas && (
              <p className="border-t border-slate-100 bg-amber-50/50 px-4 py-3 sm:px-5 text-sm text-slate-700">{equipo.notas}</p>
            )}
          </Tarjeta>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <Tarjeta titulo="Registrar mantenimiento">
            <FormMantenimiento equipoId={equipo.id} estadoActual={equipo.estado} hoy={hoy} />
          </Tarjeta>

          <Tarjeta titulo={`Historial de mantenimiento (${historial.length})`}>
            {historial.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-slate-500">Este equipo aún no tiene mantenimientos registrados.</p>
            ) : (
              <ol className="relative px-4 py-4 sm:px-5">
                {historial.map((m, i) => (
                  <li key={m.id} className="relative pb-6 pl-8 last:pb-0">
                    {i < historial.length - 1 && <span className="absolute left-[7px] top-4 h-full w-px bg-slate-200" aria-hidden />}
                    <span className="absolute left-0 top-1 size-[15px] rounded-full border-2 border-white bg-teal-600 ring-1 ring-slate-200" aria-hidden />
                    <div className="flex flex-wrap items-center gap-2">
                      <time className="text-sm font-semibold text-slate-900">{formatoFecha(m.fecha)}</time>
                      <TipoMantenimientoBadge tipo={m.tipo} />
                      <span className="text-xs text-slate-400">→</span>
                      <EstadoBadge estado={m.estadoResultante} />
                      <Link
                        href={`/mantenimientos/${m.id}/editar`}
                        className="ml-auto text-xs font-medium text-teal-700 hover:underline"
                        aria-label={`Editar mantenimiento del ${formatoFecha(m.fecha)}`}
                      >
                        Editar
                      </Link>
                    </div>
                    <p className="mt-1.5 break-words text-sm text-slate-700">{m.descripcion}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {m.tecnico}
                      {m.costo != null && ` · ${formatoMoneda(m.costo)}`}
                      {m.proximaFecha && ` · Próximo: ${formatoFecha(m.proximaFecha)}`}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Tarjeta>
        </div>
      </div>
    </div>
  );
}

function Dato({ titulo, valor, clase, nota }: { titulo: string; valor: string; clase?: string; nota?: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-4">
      <p className="text-xs font-medium text-slate-500">{titulo}</p>
      <p className={`mt-1 text-base sm:text-lg font-semibold tabular-nums ${clase ?? "text-slate-900"}`}>
        {valor}
        {nota && <span className="ml-2 text-xs font-medium">{nota}</span>}
      </p>
    </div>
  );
}

function Fila({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 px-4 py-2.5 sm:px-5">
      <dt className="shrink-0 text-slate-500">{k}</dt>
      <dd className="min-w-0 break-words text-right text-slate-900">{v}</dd>
    </div>
  );
}

function Especificaciones({ equipo }: { equipo: Equipo }) {
  const s = equipo.specs;
  if (s.tipo === "computadora") {
    return (
      <>
        <Fila k="Procesador" v={s.procesador} />
        <Fila k="Memoria RAM" v={`${s.ramGB} GB`} />
        <Fila k="Almacenamiento" v={s.almacenamiento} />
        <Fila k="Sistema operativo" v={s.sistemaOperativo} />
        {s.direccionIP && <Fila k="Dirección IP" v={<span className="font-mono">{s.direccionIP}</span>} />}
      </>
    );
  }
  const tecnologia = { laser: "Láser", tinta: "Tinta", termica: "Térmica" }[s.tecnologia];
  const conexion = { red: "Red (cable)", usb: "USB", wifi: "Wi-Fi" }[s.conexion];
  return (
    <>
      <Fila k="Tecnología" v={`${tecnologia}${s.color ? " · color" : " · monocromática"}`} />
      <Fila k="Conexión" v={conexion} />
      <Fila k="Consumible" v={s.consumible} />
      {s.direccionIP && <Fila k="Dirección IP" v={<span className="font-mono">{s.direccionIP}</span>} />}
    </>
  );
}
