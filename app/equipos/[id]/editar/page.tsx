import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { obtenerEquipo } from "@/lib/store";
import { FormEquipo } from "@/components/FormEquipo";
import { EncabezadoPagina, Esqueleto } from "@/components/ui";

export const metadata: Metadata = { title: "Editar equipo" };

export default function EditarEquipoPage({ params }: PageProps<"/equipos/[id]/editar">) {
  return (
    <Suspense fallback={<Esqueleto filas={10} />}>
      <Edicion params={params} />
    </Suspense>
  );
}

async function Edicion({ params }: { params: PageProps<"/equipos/[id]/editar">["params"] }) {
  const { id } = await params;
  const datos = await obtenerEquipo(id);
  if (!datos) notFound();
  const { equipo } = datos;

  return (
    <>
      <Link href={`/equipos/${equipo.id}`} className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-teal-700">
        ← Volver al equipo
      </Link>
      <EncabezadoPagina
        titulo={`Editar ${equipo.marca} ${equipo.modelo}`}
        descripcion={`Código de inventario ${equipo.codigoInventario}. El código y el tipo de equipo no cambian.`}
      />
      <FormEquipo equipo={equipo} />
    </>
  );
}
