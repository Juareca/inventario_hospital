import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { hoyISO, obtenerMantenimiento } from "@/lib/store";
import { FormMantenimiento } from "@/components/FormMantenimiento";
import { EncabezadoPagina, Esqueleto, Tarjeta } from "@/components/ui";

export const metadata: Metadata = { title: "Editar mantenimiento" };

export default function EditarMantenimientoPage({ params }: PageProps<"/mantenimientos/[id]/editar">) {
  return (
    <Suspense fallback={<Esqueleto filas={8} />}>
      <Edicion params={params} />
    </Suspense>
  );
}

async function Edicion({ params }: { params: PageProps<"/mantenimientos/[id]/editar">["params"] }) {
  const { id } = await params;
  const mantenimiento = await obtenerMantenimiento(id);
  if (!mantenimiento) notFound();
  const { equipo } = mantenimiento;

  return (
    <>
      <Link href={`/equipos/${equipo.id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-700">
        ← Volver al equipo
      </Link>
      <EncabezadoPagina
        titulo="Editar mantenimiento"
        descripcion={`${equipo.marca} ${equipo.modelo} · ${equipo.codigoInventario}. Si es el mantenimiento más reciente, el estado del equipo se actualiza con el resultado.`}
      />
      <Tarjeta>
        <FormMantenimiento
          equipoId={equipo.id}
          estadoActual={equipo.estado}
          hoy={hoyISO()}
          mantenimiento={mantenimiento}
        />
      </Tarjeta>
    </>
  );
}
