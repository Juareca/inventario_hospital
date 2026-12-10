const fmtFecha = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Formatea una fecha YYYY-MM-DD sin desfases por zona horaria. */
export function formatoFecha(iso?: string): string {
  if (!iso) return "—";
  return fmtFecha.format(new Date(`${iso}T00:00:00Z`));
}

const fmtMoneda = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function formatoMoneda(valor?: number): string {
  return valor == null ? "—" : fmtMoneda.format(valor);
}

/** Días entre hoy y la fecha dada (negativo si ya pasó). */
export function diasHasta(iso: string, hoy: string): number {
  const ms = Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${hoy}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}
