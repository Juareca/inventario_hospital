import type { EstadoEquipo, TipoEquipo, TipoMantenimiento } from "@/lib/types";
import { ESTADOS, TIPOS_MANTENIMIENTO } from "@/lib/types";

const coloresEstado: Record<EstadoEquipo, string> = {
  operativo: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  en_mantenimiento: "bg-amber-50 text-amber-800 ring-amber-600/20",
  fuera_de_servicio: "bg-red-50 text-red-700 ring-red-600/20",
  de_baja: "bg-slate-100 text-slate-600 ring-slate-500/20",
};

const puntoEstado: Record<EstadoEquipo, string> = {
  operativo: "bg-emerald-500",
  en_mantenimiento: "bg-amber-500",
  fuera_de_servicio: "bg-red-500",
  de_baja: "bg-slate-400",
};

export function EstadoBadge({ estado }: { estado: EstadoEquipo }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${coloresEstado[estado]}`}
    >
      <span className={`size-1.5 rounded-full ${puntoEstado[estado]}`} />
      {ESTADOS[estado]}
    </span>
  );
}

const coloresMantenimiento: Record<TipoMantenimiento, string> = {
  preventivo: "bg-sky-50 text-sky-700",
  correctivo: "bg-orange-50 text-orange-700",
  instalacion: "bg-violet-50 text-violet-700",
  actualizacion: "bg-teal-50 text-teal-700",
};

export function TipoMantenimientoBadge({ tipo }: { tipo: TipoMantenimiento }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ${coloresMantenimiento[tipo]}`}
    >
      {TIPOS_MANTENIMIENTO[tipo]}
    </span>
  );
}

export function IconoEquipo({ tipo, className = "size-5" }: { tipo: TipoEquipo; className?: string }) {
  return tipo === "computadora" ? (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8 20h8M12 16v4" strokeLinecap="round" />
    </svg>
  ) : (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
      <path d="M7 9V3h10v6" strokeLinejoin="round" />
      <rect x="3" y="9" width="18" height="8" rx="1.5" />
      <path d="M7 14h10v7H7z" strokeLinejoin="round" />
    </svg>
  );
}

export function Tarjeta({
  titulo,
  accion,
  children,
  className = "",
}: {
  titulo?: React.ReactNode;
  accion?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 rounded-xl border border-slate-200 bg-white shadow-sm ${className}`}>
      {titulo && (
        <header className="flex items-center justify-between gap-4 border-b border-slate-100 px-4 py-3.5 sm:px-5">
          <h2 className="text-sm font-semibold text-slate-900">{titulo}</h2>
          {accion}
        </header>
      )}
      {children}
    </section>
  );
}

export function EncabezadoPagina({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string;
  descripcion?: string;
  accion?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-slate-500">{descripcion}</p>}
      </div>
      {accion}
    </div>
  );
}

export function Esqueleto({ filas = 5 }: { filas?: number }) {
  return (
    <div className="animate-pulse space-y-3" aria-label="Cargando">
      {Array.from({ length: filas }, (_, i) => (
        <div key={i} className="h-10 rounded-lg bg-slate-200/70" />
      ))}
    </div>
  );
}

export const claseBotonPrimario =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm sm:min-h-10 font-medium text-white shadow-sm transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60";

export const claseBotonSecundario =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm sm:min-h-10 font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700";

export const claseInput =
  "block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 sm:min-h-10 sm:text-sm shadow-sm placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20 aria-invalid:border-red-400";

export function Campo({
  label,
  name,
  error,
  children,
  className = "",
}: {
  label: string;
  name: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}
