import Link from "next/link";
import { Suspense } from "react";
import { obtenerResumen } from "@/lib/store";
import { diasHasta, formatoFecha, formatoMoneda } from "@/lib/format";
import { ESTADOS, type EstadoEquipo } from "@/lib/types";
import {
  EncabezadoPagina,
  Esqueleto,
  EstadoBadge,
  IconoEquipo,
  Tarjeta,
  TipoMantenimientoBadge,
  claseBotonPrimario,
} from "@/components/ui";

export default function PanelPage() {
  return (
    <>
      <EncabezadoPagina
        titulo="Panel general"
        descripcion="Estado del parque tecnológico y mantenimientos pendientes."
        accion={
          <Link href="/equipos/nuevo" className={claseBotonPrimario}>
            + Registrar equipo
          </Link>
        }
      />
      <Suspense fallback={<Esqueleto filas={8} />}>
        <Panel />
      </Suspense>
    </>
  );
}

async function Panel() {
  const r = await obtenerResumen();
  const estados = Object.keys(ESTADOS) as EstadoEquipo[];
  const activos = r.total - r.porEstado.de_baja;
  const disponibilidad = activos ? Math.round((r.porEstado.operativo / activos) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Indicador titulo="Equipos registrados" valor={r.total} detalle={`${r.computadoras} computadoras · ${r.impresoras} impresoras`} />
        <Indicador titulo="Disponibilidad" valor={`${disponibilidad}%`} detalle="Operativos sobre equipos activos" />
        <Indicador
          titulo="Mantenimientos vencidos"
          valor={r.vencidos.length}
          detalle="Fecha programada ya pasó"
          alerta={r.vencidos.length > 0}
        />
        <Indicador titulo={`Costo de mantenimiento ${r.anioActual}`} valor={formatoMoneda(r.costoAnio)} detalle="Repuestos y servicios externos" />
      </div>

      <Tarjeta titulo="Equipos por estado">
        <div className="p-4 sm:p-5">
          <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
            {estados.map((e) =>
              r.porEstado[e] ? (
                <div
                  key={e}
                  className={barra[e]}
                  style={{ width: `${(r.porEstado[e] / r.total) * 100}%` }}
                  title={`${ESTADOS[e]}: ${r.porEstado[e]}`}
                />
              ) : null,
            )}
          </div>
          <ul className="mt-4 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 sm:gap-3 xl:grid-cols-4">
            {estados.map((e) => (
              <li key={e} className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2">
                <EstadoBadge estado={e} />
                <span className="text-lg font-semibold tabular-nums text-slate-900">{r.porEstado[e]}</span>
              </li>
            ))}
          </ul>
        </div>
      </Tarjeta>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <Tarjeta titulo="Mantenimiento preventivo pendiente">
          <ListaPendientes vencidos={r.vencidos} proximos={r.proximos} hoy={r.hoy} />
        </Tarjeta>

        <Tarjeta
          titulo="Últimos mantenimientos"
          accion={
            <Link href="/mantenimientos" className="text-xs font-medium text-teal-700 hover:underline">
              Ver todo
            </Link>
          }
        >
          {r.recientes.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-slate-500">Todavía no hay mantenimientos registrados.</p>
          )}
          <ul className="divide-y divide-slate-100">
            {r.recientes.map((m) => (
              <li key={m.id} className="px-4 py-3 sm:px-5">
                <div className="flex items-center justify-between gap-3">
                  <Link href={`/equipos/${m.equipo.id}`} className="truncate text-sm font-medium text-slate-900 hover:text-teal-700">
                    {m.equipo.codigoInventario} · {m.equipo.marca} {m.equipo.modelo}
                  </Link>
                  <TipoMantenimientoBadge tipo={m.tipo} />
                </div>
                <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">{m.descripcion}</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  {formatoFecha(m.fecha)} · {m.tecnico}
                </p>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>
    </div>
  );
}

const barra: Record<EstadoEquipo, string> = {
  operativo: "bg-emerald-500",
  en_mantenimiento: "bg-amber-400",
  fuera_de_servicio: "bg-red-500",
  de_baja: "bg-slate-300",
};

function Indicador({
  titulo,
  valor,
  detalle,
  alerta,
}: {
  titulo: string;
  valor: React.ReactNode;
  detalle: string;
  alerta?: boolean;
}) {
  return (
    <div className={`min-w-0 rounded-xl border bg-white p-3.5 shadow-sm sm:p-4 ${alerta ? "border-red-200" : "border-slate-200"}`}>
      <p className="text-xs font-medium text-slate-500">{titulo}</p>
      <p className={`mt-1 break-words text-xl font-semibold tabular-nums sm:text-2xl ${alerta ? "text-red-600" : "text-slate-900"}`}>{valor}</p>
      <p className="mt-1 text-xs text-slate-400">{detalle}</p>
    </div>
  );
}

type Pendiente = Awaited<ReturnType<typeof obtenerResumen>>["vencidos"][number];

function ListaPendientes({ vencidos, proximos, hoy }: { vencidos: Pendiente[]; proximos: Pendiente[]; hoy: string }) {
  const items = [...vencidos, ...proximos];
  if (items.length === 0) {
    return <p className="px-5 py-8 text-center text-sm text-slate-500">No hay mantenimientos pendientes en los próximos 30 días.</p>;
  }
  return (
    <ul className="divide-y divide-slate-100">
      {items.map((e) => {
        const dias = diasHasta(e.proximoMantenimiento!, hoy);
        const vencido = dias < 0;
        return (
          <li key={e.id}>
            <Link href={`/equipos/${e.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 active:bg-slate-50 sm:px-5">
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                <IconoEquipo tipo={e.tipo} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-slate-900">
                  {e.codigoInventario} · {e.marca} {e.modelo}
                </span>
                <span className="block truncate text-xs text-slate-500">
                  {e.area} — {e.ubicacion}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className={`block text-xs font-semibold ${vencido ? "text-red-600" : "text-amber-700"}`}>
                  {vencido ? `Vencido hace ${-dias} d` : dias === 0 ? "Hoy" : `En ${dias} d`}
                </span>
                <span className="block text-xs text-slate-400">{formatoFecha(e.proximoMantenimiento)}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
