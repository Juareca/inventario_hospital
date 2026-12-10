"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import { registrarMantenimientoAction, type EstadoFormulario } from "@/app/actions";
import { ESTADOS, TIPOS_MANTENIMIENTO, type EstadoEquipo } from "@/lib/types";
import { Campo, claseBotonPrimario, claseInput } from "./ui";

const inicial: EstadoFormulario = {};

export function FormMantenimiento({
  equipoId,
  estadoActual,
  hoy,
}: {
  equipoId: string;
  estadoActual: EstadoEquipo;
  hoy: string;
}) {
  const [estado, accion, enviando] = useActionState(registrarMantenimientoAction, inicial);
  const formRef = useRef<HTMLFormElement>(null);
  const err = estado.errores ?? {};
  const inv = (k: string) => (err[k] ? true : undefined);

  // Envío manual: evita que React vacíe el formulario cuando hay errores de validación.
  const enviar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => accion(datos));
  };

  // Tras guardar con éxito, limpia el formulario para el siguiente registro.
  useEffect(() => {
    if (estado.ok) formRef.current?.reset();
  }, [estado]);

  return (
    <form ref={formRef} action={accion} onSubmit={enviar} className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5">
      <input type="hidden" name="equipoId" value={equipoId} />
      <Campo label="Fecha" name="fecha" error={err.fecha}>
        <input id="fecha" name="fecha" type="date" defaultValue={hoy} max={hoy} className={claseInput} aria-invalid={inv("fecha")} />
      </Campo>
      <Campo label="Tipo" name="tipo" error={err.tipo}>
        <select id="tipo" name="tipo" defaultValue="preventivo" className={claseInput}>
          {Object.entries(TIPOS_MANTENIMIENTO).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Campo>
      <Campo label="Trabajo realizado" name="descripcion" error={err.descripcion} className="sm:col-span-2">
        <textarea
          id="descripcion"
          name="descripcion"
          rows={3}
          className={claseInput}
          aria-invalid={inv("descripcion")}
          placeholder="Diagnóstico, repuestos cambiados, pruebas realizadas…"
        />
      </Campo>
      <Campo label="Técnico / proveedor" name="tecnico" error={err.tecnico}>
        <input id="tecnico" name="tecnico" className={claseInput} aria-invalid={inv("tecnico")} />
      </Campo>
      <Campo label="Costo en COP (opcional)" name="costo" error={err.costo}>
        <input id="costo" name="costo" type="number" min={0} step={1000} className={claseInput} aria-invalid={inv("costo")} />
      </Campo>
      <Campo label="Estado del equipo tras el trabajo" name="estadoResultante" error={err.estadoResultante}>
        <select id="estadoResultante" name="estadoResultante" defaultValue={estadoActual === "de_baja" ? "de_baja" : "operativo"} className={claseInput}>
          {Object.entries(ESTADOS).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
      </Campo>
      <Campo label="Próximo mantenimiento (opcional)" name="proximaFecha" error={err.proximaFecha}>
        <input id="proximaFecha" name="proximaFecha" type="date" className={claseInput} aria-invalid={inv("proximaFecha")} />
      </Campo>

      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4 sm:col-span-2">
        {estado.mensaje && (
          <p className={`text-sm ${estado.ok ? "text-emerald-700" : "text-red-600"}`} aria-live="polite">
            {estado.mensaje}
          </p>
        )}
        <button type="submit" disabled={enviando} className={claseBotonPrimario}>
          {enviando ? "Guardando…" : "Registrar mantenimiento"}
        </button>
      </div>
    </form>
  );
}
