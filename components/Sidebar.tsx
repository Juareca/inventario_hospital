"use client";
import { Hospital } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { version } from "@/package.json";

const enlaces = [
  {
    href: "/",
    label: "Panel general",
    corto: "Panel",
    icono: <path d="M4 13h6V4H4zm10 7h6V11h-6zM4 20h6v-4H4zm10-16v4h6V4z" strokeLinejoin="round" />,
  },
  {
    href: "/equipos",
    label: "Equipos",
    corto: "Equipos",
    icono: (
      <>
        <rect x="3" y="4" width="18" height="12" rx="1.5" />
        <path d="M8 20h8M12 16v4" strokeLinecap="round" />
      </>
    ),
  },
  {
    href: "/mantenimientos",
    label: "Mantenimientos",
    corto: "Mantenimientos",
    icono: (
      <path
        d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"
        strokeLinejoin="round"
      />
    ),
  },
];

type Variante = "lateral" | "inferior";

// La ruta actual solo se conoce al momento de la petición, así que el menú se
// muestra primero sin resaltar y luego marca la sección activa.
function NavActiva({ variante }: { variante: Variante }) {
  return <Nav pathname={usePathname()} variante={variante} />;
}

function Nav({ pathname, variante }: { pathname: string | null; variante: Variante }) {
  const activo = (href: string) =>
    pathname !== null && (href === "/" ? pathname === "/" : pathname.startsWith(href));

  if (variante === "inferior") {
    return (
      <ul className="grid grid-cols-3">
        {enlaces.map((e) => (
          <li key={e.href}>
            <Link
              href={e.href}
              aria-current={activo(e.href) ? "page" : undefined}
              className="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium text-slate-500 transition aria-[current=page]:text-teal-700"
            >
              <svg className="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
                {e.icono}
              </svg>
              {e.corto}
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex flex-col gap-1 px-3">
      {enlaces.map((e) => (
        <li key={e.href}>
          <Link
            href={e.href}
            aria-current={activo(e.href) ? "page" : undefined}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-slate-800 hover:text-white aria-[current=page]:bg-slate-800 aria-[current=page]:text-white"
          >
            <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
              {e.icono}
            </svg>
            {e.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Marca() {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-lg bg-teal-500 text-white">
        <Hospital className="size-5" strokeWidth={2.2} />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold text-white">Inventario TI</span>
        <span className="block text-xs text-slate-400">Hospital</span>
      </span>
    </Link>
  );
}

export function Sidebar() {
  return (
    <>
      {/* Tablet y escritorio: menú lateral fijo */}
      <aside className="hidden shrink-0 flex-col bg-slate-900 text-slate-300 md:sticky md:top-0 md:flex md:h-screen md:w-60 lg:w-64">
        <div className="px-5 py-5">
          <Marca />
        </div>
        <nav aria-label="Principal">
          <Suspense fallback={<Nav pathname={null} variante="lateral" />}>
            <NavActiva variante="lateral" />
          </Suspense>
        </nav>
        <div className="mt-auto border-t border-slate-800 px-5 py-4 text-xs leading-relaxed">
          <p className="font-medium text-slate-400">Área de Sistemas</p>
          <p className="text-slate-500">Versión {version} · Datos en PostgreSQL</p>
        </div>
      </aside>

      {/* Móvil: barra superior con la marca */}
      <header className="sticky top-0 z-30 bg-slate-900 px-4 py-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] md:hidden">
        <Marca />
      </header>

      {/* Móvil: pestañas inferiores, al alcance del pulgar */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <Suspense fallback={<Nav pathname={null} variante="inferior" />}>
          <NavActiva variante="inferior" />
        </Suspense>
      </nav>
    </>
  );
}
