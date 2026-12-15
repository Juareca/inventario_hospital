import { io } from "next/cache";
import { prisma } from "./prisma";
import { Prisma } from "./generated/prisma/client";
import type {
  Equipo as EquipoDB,
  Mantenimiento as MantenimientoDB,
} from "./generated/prisma/client";
import type {
  Equipo,
  EquipoConResumen,
  Mantenimiento,
  SpecsComputadora,
  SpecsImpresora,
} from "./types";

/**
 * Acceso a datos del inventario (PostgreSQL vía Prisma).
 *
 * Toda la app lee y escribe a través de estas funciones; las páginas y acciones
 * no conocen Prisma. Aquí se convierten las filas de la base de datos a los
 * tipos de `lib/types.ts` (fechas como "YYYY-MM-DD", null → undefined).
 */

// --- Conversión fila ↔ tipos de la app -------------------------------------

/** Las columnas @db.Date llegan como medianoche UTC. */
const aISO = (d: Date) => d.toISOString().slice(0, 10);
const aISOopcional = (d: Date | null) => (d ? aISO(d) : undefined);
const aFecha = (iso: string) => new Date(`${iso}T00:00:00Z`);
const aFechaOpcional = (iso?: string) => (iso ? aFecha(iso) : null);

function aEquipo(e: EquipoDB): Equipo {
  return {
    id: e.id,
    codigoInventario: e.codigoInventario,
    tipo: e.tipo,
    marca: e.marca,
    modelo: e.modelo,
    numeroSerie: e.numeroSerie,
    area: e.area,
    ubicacion: e.ubicacion,
    responsable: e.responsable,
    estado: e.estado,
    fechaAdquisicion: aISO(e.fechaAdquisicion),
    garantiaHasta: aISOopcional(e.garantiaHasta),
    notas: e.notas ?? undefined,
    specs: e.specs as unknown as SpecsComputadora | SpecsImpresora,
  };
}

function aMantenimiento(m: MantenimientoDB): Mantenimiento {
  return {
    id: m.id,
    equipoId: m.equipoId,
    fecha: aISO(m.fecha),
    tipo: m.tipo,
    descripcion: m.descripcion,
    tecnico: m.tecnico,
    costo: m.costo ?? undefined,
    estadoResultante: m.estadoResultante,
    proximaFecha: aISOopcional(m.proximaFecha),
  };
}

export function hoyISO(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/** Más reciente primero; a igual fecha, el último registrado primero. */
const ordenHistorial = [
  { fecha: "desc" },
  { creadoEn: "desc" },
  { id: "desc" },
] satisfies Prisma.MantenimientoOrderByWithRelationInput[];

/** `historial` debe venir ordenado del más reciente al más antiguo. */
function resumir(equipo: Equipo, historial: Mantenimiento[]): EquipoConResumen {
  const ultimo = historial[0];
  return {
    ...equipo,
    totalMantenimientos: historial.length,
    ultimoMantenimiento: ultimo?.fecha,
    // Un equipo dado de baja ya no necesita mantenimiento programado.
    proximoMantenimiento:
      equipo.estado === "de_baja" ? undefined : ultimo?.proximaFecha,
  };
}

// --- Lecturas -------------------------------------------------------------
// `await io()` le indica a Next.js que estos datos cambian en cada petición:
// así no quedan congelados en el build y el build no necesita la base de datos.

export async function listarEquipos(): Promise<EquipoConResumen[]> {
  await io();
  const filas = await prisma.equipo.findMany({
    include: { mantenimientos: { orderBy: ordenHistorial } },
    orderBy: { codigoInventario: "asc" },
  });
  return filas.map(({ mantenimientos, ...e }) =>
    resumir(aEquipo(e), mantenimientos.map(aMantenimiento)),
  );
}

export async function obtenerEquipo(id: string) {
  await io();
  const fila = await prisma.equipo.findUnique({
    where: { id },
    include: { mantenimientos: { orderBy: ordenHistorial } },
  });
  if (!fila) return null;
  const { mantenimientos, ...e } = fila;
  const historial = mantenimientos.map(aMantenimiento);
  return { equipo: resumir(aEquipo(e), historial), historial };
}

export async function listarMantenimientos(limite?: number) {
  await io();
  const filas = await prisma.mantenimiento.findMany({
    include: { equipo: true },
    orderBy: ordenHistorial,
    take: limite,
  });
  return filas.map(({ equipo, ...m }) => ({
    ...aMantenimiento(m),
    equipo: aEquipo(equipo),
  }));
}

export async function obtenerResumen() {
  await io();
  const hoy = hoyISO();
  const en30 = new Date();
  en30.setDate(en30.getDate() + 30);
  const limite = en30.toISOString().slice(0, 10);
  const anioActual = hoy.slice(0, 4);

  const [equipos, costo, recientes] = await Promise.all([
    listarEquipos(),
    prisma.mantenimiento.aggregate({
      _sum: { costo: true },
      where: {
        fecha: { gte: aFecha(`${anioActual}-01-01`), lte: aFecha(`${anioActual}-12-31`) },
      },
    }),
    listarMantenimientos(6),
  ]);

  const activos = equipos.filter((e) => e.estado !== "de_baja");
  const vencidos = activos
    .filter((e) => e.proximoMantenimiento && e.proximoMantenimiento < hoy)
    .sort((a, b) => a.proximoMantenimiento!.localeCompare(b.proximoMantenimiento!));
  const proximos = activos
    .filter(
      (e) =>
        e.proximoMantenimiento &&
        e.proximoMantenimiento >= hoy &&
        e.proximoMantenimiento <= limite,
    )
    .sort((a, b) => a.proximoMantenimiento!.localeCompare(b.proximoMantenimiento!));

  const contar = (estado: Equipo["estado"]) =>
    equipos.filter((e) => e.estado === estado).length;

  return {
    hoy,
    total: equipos.length,
    computadoras: equipos.filter((e) => e.tipo === "computadora").length,
    impresoras: equipos.filter((e) => e.tipo === "impresora").length,
    porEstado: {
      operativo: contar("operativo"),
      en_mantenimiento: contar("en_mantenimiento"),
      fuera_de_servicio: contar("fuera_de_servicio"),
      de_baja: contar("de_baja"),
    },
    vencidos,
    proximos,
    costoAnio: costo._sum.costo ?? 0,
    anioActual,
    recientes,
  };
}

export async function obtenerMantenimiento(id: string) {
  await io();
  const fila = await prisma.mantenimiento.findUnique({
    where: { id },
    include: { equipo: true },
  });
  if (!fila) return null;
  const { equipo, ...m } = fila;
  return { ...aMantenimiento(m), equipo: aEquipo(equipo) };
}

// --- Escrituras -----------------------------------------------------------

/** Se lanza cuando otro equipo ya tiene ese número de serie. */
export class NumeroSerieDuplicadoError extends Error {
  constructor() {
    super("Ya existe un equipo con este número de serie.");
  }
}

const esViolacionUnica = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

export async function crearEquipo(
  data: Omit<Equipo, "id" | "codigoInventario">,
): Promise<Equipo> {
  const prefijo = data.tipo === "computadora" ? "PC" : "IMP";
  const idPrefijo = data.tipo === "computadora" ? "pc" : "imp";

  // El siguiente número se calcula a partir del último código; si dos personas
  // registran a la vez y chocan con el mismo código, se reintenta.
  for (let intento = 0; intento < 3; intento++) {
    const existentes = await prisma.equipo.findMany({
      where: { tipo: data.tipo },
      select: { codigoInventario: true },
    });
    const numeros = existentes.map((e) => Number(e.codigoInventario.split("-").pop()) || 0);
    const n = String(Math.max(0, ...numeros) + 1).padStart(3, "0");

    try {
      const fila = await prisma.equipo.create({
        data: {
          ...data,
          id: `${idPrefijo}-${n}`,
          codigoInventario: `HSP-${prefijo}-${n}`,
          fechaAdquisicion: aFecha(data.fechaAdquisicion),
          garantiaHasta: aFechaOpcional(data.garantiaHasta),
          notas: data.notas ?? null,
          specs: { ...data.specs },
        },
      });
      return aEquipo(fila);
    } catch (error) {
      // Un número de serie repetido no se arregla reintentando.
      const campos = (error as Prisma.PrismaClientKnownRequestError).meta?.target;
      const porSerie = JSON.stringify(campos ?? "").includes("numero_serie");
      if (esViolacionUnica(error) && porSerie) throw new NumeroSerieDuplicadoError();
      if (!esViolacionUnica(error)) throw error;
    }
  }
  throw new Error("No se pudo asignar un código de inventario. Intenta de nuevo.");
}

/** `excluirId`: al editar, el propio equipo no cuenta como duplicado. */
export async function existeNumeroSerie(
  numeroSerie: string,
  excluirId?: string,
): Promise<boolean> {
  const fila = await prisma.equipo.findFirst({
    where: {
      numeroSerie: { equals: numeroSerie.trim(), mode: "insensitive" },
      ...(excluirId ? { id: { not: excluirId } } : {}),
    },
    select: { id: true },
  });
  return fila !== null;
}

export async function registrarMantenimiento(
  data: Omit<Mantenimiento, "id">,
): Promise<Mantenimiento | null> {
  return prisma.$transaction(async (tx) => {
    const equipo = await tx.equipo.findUnique({
      where: { id: data.equipoId },
      select: { id: true },
    });
    if (!equipo) return null;

    const posteriores = await tx.mantenimiento.count({
      where: { equipoId: data.equipoId, fecha: { gt: aFecha(data.fecha) } },
    });

    const fila = await tx.mantenimiento.create({
      data: {
        equipoId: data.equipoId,
        fecha: aFecha(data.fecha),
        tipo: data.tipo,
        descripcion: data.descripcion,
        tecnico: data.tecnico,
        costo: data.costo ?? null,
        estadoResultante: data.estadoResultante,
        proximaFecha: aFechaOpcional(data.proximaFecha),
      },
    });

    // Si es el registro más reciente, el estado del equipo pasa a ser su resultado.
    if (posteriores === 0) {
      await tx.equipo.update({
        where: { id: data.equipoId },
        data: { estado: data.estadoResultante },
      });
    }
    return aMantenimiento(fila);
  });
}

/**
 * Actualiza los datos de un equipo. El id, el código de inventario y el tipo no
 * cambian (el código depende del tipo). Devuelve null si el equipo no existe o
 * si las especificaciones no corresponden a su tipo.
 */
export async function actualizarEquipo(
  id: string,
  data: Omit<Equipo, "id" | "codigoInventario" | "tipo">,
): Promise<Equipo | null> {
  const actual = await prisma.equipo.findUnique({ where: { id }, select: { tipo: true } });
  if (!actual || actual.tipo !== data.specs.tipo) return null;
  try {
    const fila = await prisma.equipo.update({
      where: { id },
      data: {
        marca: data.marca,
        modelo: data.modelo,
        numeroSerie: data.numeroSerie,
        area: data.area,
        ubicacion: data.ubicacion,
        responsable: data.responsable,
        estado: data.estado,
        fechaAdquisicion: aFecha(data.fechaAdquisicion),
        garantiaHasta: aFechaOpcional(data.garantiaHasta),
        notas: data.notas ?? null,
        specs: { ...data.specs },
      },
    });
    return aEquipo(fila);
  } catch (error) {
    if (esViolacionUnica(error)) throw new NumeroSerieDuplicadoError();
    throw error;
  }
}

/**
 * Corrige un mantenimiento ya registrado (el equipo al que pertenece no cambia).
 * Si era o pasa a ser el más reciente del equipo, el estado del equipo se
 * recalcula con el resultado del mantenimiento más reciente, igual que al registrar.
 */
export async function actualizarMantenimiento(
  id: string,
  data: Omit<Mantenimiento, "id" | "equipoId">,
): Promise<Mantenimiento | null> {
  return prisma.$transaction(async (tx) => {
    const actual = await tx.mantenimiento.findUnique({ where: { id } });
    if (!actual) return null;

    const masReciente = () =>
      tx.mantenimiento.findFirst({
        where: { equipoId: actual.equipoId },
        orderBy: ordenHistorial,
        select: { id: true, estadoResultante: true },
      });
    const eraElMasReciente = (await masReciente())?.id === id;

    const fila = await tx.mantenimiento.update({
      where: { id },
      data: {
        fecha: aFecha(data.fecha),
        tipo: data.tipo,
        descripcion: data.descripcion,
        tecnico: data.tecnico,
        costo: data.costo ?? null,
        estadoResultante: data.estadoResultante,
        proximaFecha: aFechaOpcional(data.proximaFecha),
      },
    });

    const ultimo = await masReciente();
    if (ultimo && (eraElMasReciente || ultimo.id === id)) {
      await tx.equipo.update({
        where: { id: actual.equipoId },
        data: { estado: ultimo.estadoResultante },
      });
    }
    return aMantenimiento(fila);
  });
}
