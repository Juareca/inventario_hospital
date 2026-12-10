"use client";

import { startTransition, useActionState, useState } from "react";
import { crearEquipoAction, type EstadoFormulario } from "@/app/actions";
import { AREAS, ESTADOS, type TipoEquipo } from "@/lib/types";
import { Campo, IconoEquipo, Tarjeta, claseBotonPrimario, claseInput } from "./ui";

const inicial: EstadoFormulario = {};

export function FormEquipo() {
  const [estado, accion, enviando] = useActionState(crearEquipoAction, inicial);
  const [tipo, setTipo] = useState<TipoEquipo>("computadora");
  const err = estado.errores ?? {};
  const inv = (k: string) => (err[k] ? true : undefined);

  // Envío manual: evita que React vacíe el formulario cuando hay errores de validación.
  const enviar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => accion(datos));
  };

  return (
    <form action={accion} onSubmit={enviar} className="space-y-6">
      <Tarjeta titulo="Tipo de equipo">
        <div className="grid grid-cols-2 gap-3 p-4 sm:p-5">
          {(["computadora", "impresora"] as const).map((t) => (
            <label
              key={t}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-slate-200 p-3 text-center sm:flex-row sm:gap-3 sm:p-4 sm:text-left transition has-checked:border-teal-600 has-checked:bg-teal-50/60 has-checked:ring-1 has-checked:ring-teal-600"
            >
              <input
                type="radio"
                name="tipo"
                value={t}
                checked={tipo === t}
                onChange={() => setTipo(t)}
                className="sr-only"
              />
              <span className="grid size-10 place-items-center rounded-lg bg-white text-teal-700 shadow-sm ring-1 ring-slate-200">
                <IconoEquipo tipo={t} />
              </span>
              <span className="text-sm font-medium capitalize text-slate-900">{t}</span>
            </label>
          ))}
        </div>
      </Tarjeta>

      <Tarjeta titulo="Datos generales">
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
          <Campo label="Marca" name="marca" error={err.marca}>
            <input id="marca" name="marca" className={claseInput} aria-invalid={inv("marca")} placeholder="Dell, HP, Lenovo…" />
          </Campo>
          <Campo label="Modelo" name="modelo" error={err.modelo}>
            <input id="modelo" name="modelo" className={claseInput} aria-invalid={inv("modelo")} />
          </Campo>
          <Campo label="Número de serie" name="numeroSerie" error={err.numeroSerie}>
            <input id="numeroSerie" name="numeroSerie" className={`${claseInput} font-mono`} aria-invalid={inv("numeroSerie")} />
          </Campo>
          <Campo label="Área" name="area" error={err.area}>
            <select id="area" name="area" className={claseInput} aria-invalid={inv("area")} defaultValue="">
              <option value="" disabled>
                Selecciona…
              </option>
              {AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
          </Campo>
          <Campo label="Ubicación" name="ubicacion" error={err.ubicacion}>
            <input id="ubicacion" name="ubicacion" className={claseInput} aria-invalid={inv("ubicacion")} placeholder="Consultorio 3, Piso 2…" />
          </Campo>
          <Campo label="Responsable" name="responsable" error={err.responsable}>
            <input id="responsable" name="responsable" className={claseInput} aria-invalid={inv("responsable")} />
          </Campo>
          <Campo label="Estado" name="estado" error={err.estado}>
            <select id="estado" name="estado" className={claseInput} defaultValue="operativo">
              {Object.entries(ESTADOS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Campo>
          <Campo label="Fecha de adquisición" name="fechaAdquisicion" error={err.fechaAdquisicion}>
            <input id="fechaAdquisicion" name="fechaAdquisicion" type="date" className={claseInput} aria-invalid={inv("fechaAdquisicion")} />
          </Campo>
          <Campo label="Garantía hasta (opcional)" name="garantiaHasta" error={err.garantiaHasta}>
            <input id="garantiaHasta" name="garantiaHasta" type="date" className={claseInput} aria-invalid={inv("garantiaHasta")} />
          </Campo>
        </div>
      </Tarjeta>

      <Tarjeta titulo={tipo === "computadora" ? "Especificaciones de la computadora" : "Especificaciones de la impresora"}>
        {tipo === "computadora" ? (
          <div key="pc" className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
            <Campo label="Procesador" name="procesador" error={err.procesador}>
              <input id="procesador" name="procesador" className={claseInput} aria-invalid={inv("procesador")} placeholder="Intel Core i5-13500" />
            </Campo>
            <Campo label="RAM (GB)" name="ramGB" error={err.ramGB}>
              <input id="ramGB" name="ramGB" type="number" min={1} className={claseInput} aria-invalid={inv("ramGB")} placeholder="16" />
            </Campo>
            <Campo label="Almacenamiento" name="almacenamiento" error={err.almacenamiento}>
              <input id="almacenamiento" name="almacenamiento" className={claseInput} aria-invalid={inv("almacenamiento")} placeholder="SSD 512 GB" />
            </Campo>
            <Campo label="Sistema operativo" name="sistemaOperativo" error={err.sistemaOperativo}>
              <input id="sistemaOperativo" name="sistemaOperativo" className={claseInput} aria-invalid={inv("sistemaOperativo")} placeholder="Windows 11 Pro" />
            </Campo>
            <Campo label="Dirección IP (opcional)" name="direccionIP" error={err.direccionIP}>
              <input id="direccionIP" name="direccionIP" className={`${claseInput} font-mono`} aria-invalid={inv("direccionIP")} placeholder="10.10.1.20" />
            </Campo>
          </div>
        ) : (
          <div key="imp" className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
            <Campo label="Tecnología" name="tecnologia" error={err.tecnologia}>
              <select id="tecnologia" name="tecnologia" className={claseInput} defaultValue="laser">
                <option value="laser">Láser</option>
                <option value="tinta">Tinta</option>
                <option value="termica">Térmica (etiquetas / manillas)</option>
              </select>
            </Campo>
            <Campo label="Conexión" name="conexion" error={err.conexion}>
              <select id="conexion" name="conexion" className={claseInput} defaultValue="red">
                <option value="red">Red (cable)</option>
                <option value="wifi">Wi-Fi</option>
                <option value="usb">USB</option>
              </select>
            </Campo>
            <Campo label="Consumible" name="consumible" error={err.consumible}>
              <input id="consumible" name="consumible" className={claseInput} aria-invalid={inv("consumible")} placeholder="Tóner HP 58A" />
            </Campo>
            <Campo label="Dirección IP (opcional)" name="direccionIP" error={err.direccionIP}>
              <input id="direccionIP" name="direccionIP" className={`${claseInput} font-mono`} aria-invalid={inv("direccionIP")} placeholder="10.10.1.200" />
            </Campo>
            <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700">
              <input type="checkbox" name="color" className="size-4 rounded border-slate-300 accent-teal-700" />
              Imprime a color
            </label>
          </div>
        )}
      </Tarjeta>

      <Tarjeta titulo="Notas">
        <div className="p-4 sm:p-5">
          <textarea name="notas" rows={3} className={claseInput} placeholder="Observaciones, accesorios, software especial…" aria-label="Notas" />
        </div>
      </Tarjeta>

      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end sm:gap-4">
        {estado.mensaje && (
          <p className="text-sm text-red-600" aria-live="polite">
            {estado.mensaje}
          </p>
        )}
        <button type="submit" disabled={enviando} className={claseBotonPrimario}>
          {enviando ? "Guardando…" : "Guardar equipo"}
        </button>
      </div>
    </form>
  );
}
