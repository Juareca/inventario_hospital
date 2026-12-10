import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { hoyISO, listarEquipos } from "@/lib/store";
import { TablaEquipos } from "@/components/TablaEquipos";
import { EncabezadoPagina, Esqueleto, claseBotonPrimario } from "@/components/ui";

export const metadata: Metadata = { title: "Equipos" };

export default function EquiposPage() {
  return (
    <>
      <EncabezadoPagina
        titulo="Equipos"
        descripcion="Computadoras e impresoras registradas en el inventario."
        accion={
          <Link href="/equipos/nuevo" className={claseBotonPrimario}>
            + Registrar equipo
          </Link>
        }
      />
      <Suspense fallback={<Esqueleto filas={8} />}>
        <Listado />
      </Suspense>
    </>
  );
}

async function Listado() {
  const equipos = await listarEquipos();
  return <TablaEquipos equipos={equipos} hoy={hoyISO()} />;
}
