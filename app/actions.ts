"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  NumeroSerieDuplicadoError,
  actualizarEquipo,
  actualizarMantenimiento,
  crearEquipo,
  existeNumeroSerie,
  registrarMantenimiento,
} from "@/lib/store";
import {
  AREAS,
  ESTADOS,
  TIPOS_MANTENIMIENTO,
  type Equipo,
  type EstadoEquipo,
  type Mantenimiento,
  type SpecsComputadora,
  type SpecsImpresora,
  type TipoMantenimiento,
} from "@/lib/types";

// NOTA MVP: no hay autenticación. Antes de usarlo en producción, cada acción
// debe verificar la sesión y los permisos del usuario.

export interface EstadoFormulario {
  errores?: Record<string, string>;
  mensaje?: string;
  ok?: boolean;
}

/** Error inesperado de la base de datos: se registra y se avisa sin romper la página. */
function errorBaseDatos(error: unknown): EstadoFormulario {
  console.error("[inventario] Error de base de datos:", error);
  return {
    mensaje:
      "No se pudo guardar: la base de datos no respondió. Verifica que esté encendida (pnpm db:up) e inténtalo de nuevo.",
  };
}

const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const fechaValida = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v));
const revisar = (errores: Record<string, string>): EstadoFormulario => ({
  errores,
  mensaje: "Revisa los campos marcados.",
});

// --- Equipos --------------------------------------------------------------

type DatosEquipo = Omit<Equipo, "id" | "codigoInventario">;

/**
 * Valida el formulario de equipo. `idActual` se pasa al editar, para que el
 * número de serie del propio equipo no cuente como duplicado.
 */
async function validarEquipo(
  fd: FormData,
  idActual?: string,
): Promise<{ datos: DatosEquipo } | { errores: Record<string, string> }> {
  const errores: Record<string, string> = {};
  const requerido = (k: string, etiqueta: string) => {
    const v = texto(fd, k);
    if (!v) errores[k] = `${etiqueta} es obligatorio.`;
    return v;
  };

  const tipo = texto(fd, "tipo");
  if (tipo !== "computadora" && tipo !== "impresora") errores.tipo = "Tipo inválido.";

  const marca = requerido("marca", "La marca");
  const modelo = requerido("modelo", "El modelo");
  const numeroSerie = requerido("numeroSerie", "El número de serie");
  const area = requerido("area", "El área");
  const ubicacion = requerido("ubicacion", "La ubicación");
  const responsable = requerido("responsable", "El responsable");
  const fechaAdquisicion = requerido("fechaAdquisicion", "La fecha de adquisición");
  const garantiaHasta = texto(fd, "garantiaHasta") || undefined;
  const estado = texto(fd, "estado") as EstadoEquipo;
  const notas = texto(fd, "notas") || undefined;
  const direccionIP = texto(fd, "direccionIP") || undefined;

  if (area && !(AREAS as readonly string[]).includes(area)) errores.area = "Área inválida.";
  if (!Object.hasOwn(ESTADOS, estado)) errores.estado = "Estado inválido.";
  if (fechaAdquisicion && !fechaValida(fechaAdquisicion)) errores.fechaAdquisicion = "Fecha inválida.";
  if (garantiaHasta && !fechaValida(garantiaHasta)) errores.garantiaHasta = "Fecha inválida.";
  if (numeroSerie && (await existeNumeroSerie(numeroSerie, idActual).catch(() => false)))
    errores.numeroSerie = "Ya existe un equipo con este número de serie.";
  if (direccionIP && !/^(\d{1,3}\.){3}\d{1,3}$/.test(direccionIP))
    errores.direccionIP = "IP inválida (ej. 10.10.1.20).";

  let specs: SpecsComputadora | SpecsImpresora | undefined;
  if (tipo === "computadora") {
    const procesador = requerido("procesador", "El procesador");
    const ram = Number(texto(fd, "ramGB"));
    const almacenamiento = requerido("almacenamiento", "El almacenamiento");
    const sistemaOperativo = requerido("sistemaOperativo", "El sistema operativo");
    if (!Number.isInteger(ram) || ram <= 0) errores.ramGB = "Indica la RAM en GB.";
    specs = { tipo, procesador, ramGB: ram, almacenamiento, sistemaOperativo, direccionIP };
  } else if (tipo === "impresora") {
    const tecnologia = texto(fd, "tecnologia") as SpecsImpresora["tecnologia"];
    const conexion = texto(fd, "conexion") as SpecsImpresora["conexion"];
    const consumible = requerido("consumible", "El consumible");
    if (!["laser", "tinta", "termica"].includes(tecnologia)) errores.tecnologia = "Tecnología inválida.";
    if (!["red", "usb", "wifi"].includes(conexion)) errores.conexion = "Conexión inválida.";
    specs = { tipo, tecnologia, conexion, consumible, color: fd.get("color") === "on", direccionIP };
  }

  if (Object.keys(errores).length > 0 || !specs) return { errores };

  return {
    datos: {
      tipo: specs.tipo,
      marca,
      modelo,
      numeroSerie,
      area,
      ubicacion,
      responsable,
      estado,
      fechaAdquisicion,
      garantiaHasta,
      notas,
      specs,
    },
  };
}

export async function crearEquipoAction(
  _prev: EstadoFormulario,
  fd: FormData,
): Promise<EstadoFormulario> {
  const r = await validarEquipo(fd);
  if ("errores" in r) return revisar(r.errores);

  let equipo;
  try {
    equipo = await crearEquipo(r.datos);
  } catch (error) {
    if (error instanceof NumeroSerieDuplicadoError) return revisar({ numeroSerie: error.message });
    return errorBaseDatos(error);
  }

  revalidatePath("/", "layout");
  // redirect() va fuera del try: funciona lanzando una excepción especial.
  redirect(`/equipos/${equipo.id}`);
}

export async function editarEquipoAction(
  _prev: EstadoFormulario,
  fd: FormData,
): Promise<EstadoFormulario> {
  const id = texto(fd, "id");
  const r = await validarEquipo(fd, id);
  if ("errores" in r) return revisar(r.errores);

  let equipo;
  try {
    // El tipo no se actualiza: actualizarEquipo solo lo usa para comprobar las especificaciones.
    equipo = await actualizarEquipo(id, r.datos);
  } catch (error) {
    if (error instanceof NumeroSerieDuplicadoError) return revisar({ numeroSerie: error.message });
    return errorBaseDatos(error);
  }
  if (!equipo) return { mensaje: "El equipo no existe o su tipo no coincide." };

  revalidatePath("/", "layout");
  redirect(`/equipos/${equipo.id}`);
}

// --- Mantenimientos -------------------------------------------------------

type DatosMantenimiento = Omit<Mantenimiento, "id" | "equipoId">;

function validarMantenimiento(
  fd: FormData,
): { datos: DatosMantenimiento } | { errores: Record<string, string> } {
  const errores: Record<string, string> = {};
  const fecha = texto(fd, "fecha");
  const tipo = texto(fd, "tipo") as TipoMantenimiento;
  const descripcion = texto(fd, "descripcion");
  const tecnico = texto(fd, "tecnico");
  const estadoResultante = texto(fd, "estadoResultante") as EstadoEquipo;
  const proximaFecha = texto(fd, "proximaFecha") || undefined;
  const costoTxt = texto(fd, "costo");
  const costo = costoTxt ? Number(costoTxt) : undefined;

  if (!fechaValida(fecha)) errores.fecha = "Indica la fecha.";
  if (!Object.hasOwn(TIPOS_MANTENIMIENTO, tipo)) errores.tipo = "Tipo inválido.";
  if (descripcion.length < 5) errores.descripcion = "Describe el trabajo realizado.";
  if (!tecnico) errores.tecnico = "Indica quién realizó el trabajo.";
  if (!Object.hasOwn(ESTADOS, estadoResultante)) errores.estadoResultante = "Estado inválido.";
  if (costo != null && (!Number.isInteger(costo) || costo < 0 || costo > 2_000_000_000))
    errores.costo = "Costo inválido (pesos, sin decimales).";
  if (proximaFecha) {
    if (!fechaValida(proximaFecha)) errores.proximaFecha = "Fecha inválida.";
    else if (fecha && proximaFecha <= fecha)
      errores.proximaFecha = "Debe ser posterior a la fecha del mantenimiento.";
  }

  if (Object.keys(errores).length > 0) return { errores };
  return { datos: { fecha, tipo, descripcion, tecnico, costo, estadoResultante, proximaFecha } };
}

export async function registrarMantenimientoAction(
  _prev: EstadoFormulario,
  fd: FormData,
): Promise<EstadoFormulario> {
  const r = validarMantenimiento(fd);
  if ("errores" in r) return revisar(r.errores);

  let creado;
  try {
    creado = await registrarMantenimiento({ equipoId: texto(fd, "equipoId"), ...r.datos });
  } catch (error) {
    return errorBaseDatos(error);
  }
  if (!creado) return { mensaje: "El equipo no existe." };

  revalidatePath("/", "layout");
  return { ok: true, mensaje: "Mantenimiento registrado." };
}

export async function editarMantenimientoAction(
  _prev: EstadoFormulario,
  fd: FormData,
): Promise<EstadoFormulario> {
  const r = validarMantenimiento(fd);
  if ("errores" in r) return revisar(r.errores);

  let actualizado;
  try {
    actualizado = await actualizarMantenimiento(texto(fd, "id"), r.datos);
  } catch (error) {
    return errorBaseDatos(error);
  }
  if (!actualizado) return { mensaje: "El mantenimiento no existe." };

  revalidatePath("/", "layout");
  redirect(`/equipos/${actualizado.equipoId}`);
}
