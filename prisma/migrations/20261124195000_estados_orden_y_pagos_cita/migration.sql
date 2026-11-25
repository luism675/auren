-- Rename EstadoOrden enum values in-place
ALTER TYPE "EstadoOrden" RENAME VALUE 'NUEVO' TO 'POR_CONFIRMAR';
ALTER TYPE "EstadoOrden" RENAME VALUE 'PROGRAMADO' TO 'CONFIRMADA';
ALTER TYPE "EstadoOrden" RENAME VALUE 'EN_PROCESO' TO 'EN_EJECUCION';
ALTER TYPE "EstadoOrden" RENAME VALUE 'FINALIZADO' TO 'COMPLETADA';
ALTER TYPE "EstadoOrden" RENAME VALUE 'REPROGRAMADO' TO 'REPROGRAMADA';
ALTER TYPE "EstadoOrden" RENAME VALUE 'CANCELADO' TO 'CANCELADA';

-- Add PARCIAL to EstadoCobro
ALTER TYPE "EstadoCobro" ADD VALUE IF NOT EXISTS 'PARCIAL' AFTER 'PENDIENTE';

-- Update OrdenServicio defaults and commercial/payment columns
ALTER TABLE "ordenes_servicio"
  ALTER COLUMN "estado" SET DEFAULT 'POR_CONFIRMAR',
  ADD COLUMN "descuentoValor" DECIMAL(12,2) NOT NULL DEFAULT 0,
  ADD COLUMN "cuponCodigo" TEXT,
  ADD COLUMN "metodoPagoAcordado" "MetodoPago",
  ADD COLUMN "estadoPago" "EstadoCobro" NOT NULL DEFAULT 'PENDIENTE',
  ADD COLUMN "valorPagado" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- Add valorPagado to Cobro
ALTER TABLE "cobros"
  ADD COLUMN "valorPagado" DECIMAL(12,2) NOT NULL DEFAULT 0;

-- Backfill valorPagado for any existing PAGADO rows
UPDATE "cobros" SET "valorPagado" = "valor" WHERE "estado" = 'PAGADO';
