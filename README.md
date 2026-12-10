# Inventario Tecnológico · Hospital (MVP)

Prototipo para gestionar el inventario de **computadoras e impresoras** del hospital
y su **historial de mantenimiento**.

Los datos se guardan en **PostgreSQL** (en Docker) a través de **Prisma**.

## Funcionalidades

- **Panel general**: total de equipos, disponibilidad, mantenimientos vencidos y
  próximos (30 días), costo anual y últimas intervenciones.
- **Equipos**: listado con búsqueda (código, marca, serie, responsable, IP) y filtros
  por tipo, estado y área.
- **Ficha del equipo**: datos técnicos, garantía, historial de mantenimiento en línea
  de tiempo y formulario para registrar un nuevo mantenimiento.
- **Registrar equipo**: alta de computadoras o impresoras con código de inventario
  automático (`HSP-PC-###`, `HSP-IMP-###`) y validación (p. ej. serie duplicada).
- **Mantenimientos**: historial global de todas las intervenciones.

Al registrar un mantenimiento se indica el estado en que queda el equipo
(operativo, en mantenimiento, fuera de servicio, de baja) y la fecha del próximo
mantenimiento preventivo; con eso se calculan las alertas del panel.

## Ejecutar

Requisitos: Node 20.19+, pnpm y Docker Desktop (en WSL: activar la integración
en *Settings → Resources → WSL Integration*).

```bash
pnpm install              # también genera el cliente de Prisma
cp .env.example .env      # y cambia la contraseña
pnpm db:up                # levanta PostgreSQL en Docker (puerto 5434)
pnpm db:migrate           # crea las tablas (vacías)
pnpm dev
```

Abrir http://localhost:3000

## Base de datos

| Comando | Qué hace |
| --- | --- |
| `pnpm db:up` / `pnpm db:down` | Enciende / apaga el contenedor de PostgreSQL. Los datos se conservan en el volumen `inventario_pgdata`. |
| `pnpm db:migrate` | Aplica migraciones pendientes; tras cambiar `prisma/schema.prisma`, crea una nueva (`pnpm db:migrate --name descripcion`). |
| `pnpm db:deploy` | Aplica migraciones en producción (sin crear nuevas). |
| `pnpm db:studio` | Abre Prisma Studio para ver y editar los datos en el navegador. |

La base de datos arranca **vacía**, lista para registrar los equipos reales.

Para borrar también el volumen con los datos: `docker compose down -v`.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `lib/types.ts` | Modelo de datos (Equipo, Mantenimiento, estados, áreas) |
| `prisma/schema.prisma` | Tablas `equipos` y `mantenimientos` (las especificaciones técnicas van en una columna JSON) |
| `prisma/migrations/` | Historial de migraciones de la base de datos |
| `lib/prisma.ts` | Cliente de Prisma compartido |
| `lib/store.ts` | **Único punto de acceso a datos**: consultas Prisma y conversión a los tipos de la app |
| `docker-compose.yml`, `.env.example` | PostgreSQL 17 en Docker y variables de conexión |
| `app/actions.ts` | Server Actions con validación (alta de equipo, registro de mantenimiento) |
| `app/` | Páginas: `/`, `/equipos`, `/equipos/nuevo`, `/equipos/[id]`, `/mantenimientos` |
| `components/` | UI reutilizable, tabla con filtros y formularios |

## Próximos pasos sugeridos

1. Autenticación y roles (técnico, jefe de área, administrador).
2. Editar / dar de baja equipos, adjuntar actas y fotos.
3. Exportar a Excel/PDF y etiquetas con código QR por equipo.
4. Otros tipos de equipo (monitores, UPS, escáneres, equipos de red).
