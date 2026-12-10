export type TipoEquipo = "computadora" | "impresora";

export type EstadoEquipo =
  | "operativo"
  | "en_mantenimiento"
  | "fuera_de_servicio"
  | "de_baja";

export type TipoMantenimiento =
  | "preventivo"
  | "correctivo"
  | "instalacion"
  | "actualizacion";

export interface SpecsComputadora {
  tipo: "computadora";
  procesador: string;
  ramGB: number;
  almacenamiento: string;
  sistemaOperativo: string;
  direccionIP?: string;
}

export interface SpecsImpresora {
  tipo: "impresora";
  tecnologia: "laser" | "tinta" | "termica";
  color: boolean;
  conexion: "red" | "usb" | "wifi";
  consumible: string;
  direccionIP?: string;
}

export interface Equipo {
  id: string;
  codigoInventario: string;
  tipo: TipoEquipo;
  marca: string;
  modelo: string;
  numeroSerie: string;
  area: string;
  ubicacion: string;
  responsable: string;
  estado: EstadoEquipo;
  fechaAdquisicion: string; // YYYY-MM-DD
  garantiaHasta?: string; // YYYY-MM-DD
  notas?: string;
  specs: SpecsComputadora | SpecsImpresora;
}

export interface Mantenimiento {
  id: string;
  equipoId: string;
  fecha: string; // YYYY-MM-DD
  tipo: TipoMantenimiento;
  descripcion: string;
  tecnico: string;
  costo?: number;
  estadoResultante: EstadoEquipo;
  proximaFecha?: string; // YYYY-MM-DD
}

/** Equipo con datos derivados de su historial de mantenimiento. */
export interface EquipoConResumen extends Equipo {
  ultimoMantenimiento?: string;
  proximoMantenimiento?: string;
  totalMantenimientos: number;
}

export const AREAS = [
  "Urgencias",
  "UCI",
  "Hospitalización",
  "Laboratorio",
  "Radiología",
  "Farmacia",
  "Admisión",
  "Consulta Externa",
  "Quirófanos",
  "Administración",
  "Sistemas",
] as const;

export const ESTADOS: Record<EstadoEquipo, string> = {
  operativo: "Operativo",
  en_mantenimiento: "En mantenimiento",
  fuera_de_servicio: "Fuera de servicio",
  de_baja: "De baja",
};

export const TIPOS_MANTENIMIENTO: Record<TipoMantenimiento, string> = {
  preventivo: "Preventivo",
  correctivo: "Correctivo",
  instalacion: "Instalación",
  actualizacion: "Actualización",
};
