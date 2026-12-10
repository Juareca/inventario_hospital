import type { Metadata } from "next";
import Link from "next/link";
import { FormEquipo } from "@/components/FormEquipo";
import { EncabezadoPagina } from "@/components/ui";

export const metadata: Metadata = { title: "Registrar equipo" };

export default function NuevoEquipoPage() {
  return (
    <>
      <Link href="/equipos" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-700">
        ← Volver a equipos
      </Link>
      <EncabezadoPagina
        titulo="Registrar equipo"
        descripcion="El código de inventario (HSP-PC-### / HSP-IMP-###) se asigna automáticamente."
      />
      <FormEquipo />
    </>
  );
}
