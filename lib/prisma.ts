import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client";

/**
 * Cliente único de Prisma para toda la app.
 *
 * En desarrollo, la recarga en caliente vuelve a ejecutar los módulos; se guarda
 * en globalThis para no abrir una conexión nueva a PostgreSQL en cada cambio.
 */
function crearCliente() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Falta DATABASE_URL. Copia .env.example a .env y revisa los datos de conexión.");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

const g = globalThis as typeof globalThis & { __prisma?: ReturnType<typeof crearCliente> };

export const prisma = g.__prisma ?? crearCliente();

if (process.env.NODE_ENV !== "production") g.__prisma = prisma;
