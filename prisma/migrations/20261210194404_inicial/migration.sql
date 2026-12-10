-- CreateEnum
CREATE TYPE "TipoEquipo" AS ENUM ('computadora', 'impresora');

-- CreateEnum
CREATE TYPE "EstadoEquipo" AS ENUM ('operativo', 'en_mantenimiento', 'fuera_de_servicio', 'de_baja');

-- CreateEnum
CREATE TYPE "TipoMantenimiento" AS ENUM ('preventivo', 'correctivo', 'instalacion', 'actualizacion');

-- CreateTable
CREATE TABLE "equipos" (
    "id" TEXT NOT NULL,
    "codigo_inventario" TEXT NOT NULL,
    "tipo" "TipoEquipo" NOT NULL,
    "marca" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "numero_serie" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "ubicacion" TEXT NOT NULL,
    "responsable" TEXT NOT NULL,
    "estado" "EstadoEquipo" NOT NULL DEFAULT 'operativo',
    "fecha_adquisicion" DATE NOT NULL,
    "garantia_hasta" DATE,
    "notas" TEXT,
    "specs" JSONB NOT NULL,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "equipos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mantenimientos" (
    "id" TEXT NOT NULL,
    "equipo_id" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "tipo" "TipoMantenimiento" NOT NULL,
    "descripcion" TEXT NOT NULL,
    "tecnico" TEXT NOT NULL,
    "costo" INTEGER,
    "estado_resultante" "EstadoEquipo" NOT NULL,
    "proxima_fecha" DATE,
    "creado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mantenimientos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "equipos_codigo_inventario_key" ON "equipos"("codigo_inventario");

-- CreateIndex
CREATE UNIQUE INDEX "equipos_numero_serie_key" ON "equipos"("numero_serie");

-- CreateIndex
CREATE INDEX "equipos_tipo_idx" ON "equipos"("tipo");

-- CreateIndex
CREATE INDEX "equipos_estado_idx" ON "equipos"("estado");

-- CreateIndex
CREATE INDEX "equipos_area_idx" ON "equipos"("area");

-- CreateIndex
CREATE INDEX "mantenimientos_equipo_id_fecha_idx" ON "mantenimientos"("equipo_id", "fecha");

-- CreateIndex
CREATE INDEX "mantenimientos_fecha_idx" ON "mantenimientos"("fecha");

-- AddForeignKey
ALTER TABLE "mantenimientos" ADD CONSTRAINT "mantenimientos_equipo_id_fkey" FOREIGN KEY ("equipo_id") REFERENCES "equipos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
