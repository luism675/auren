-- AlterTable
ALTER TABLE "ordenes_servicio" ADD COLUMN "solicitada_por_cliente" BOOLEAN NOT NULL DEFAULT false;

-- Las solicitudes anteriores solo se reconocen por el prefijo que escribe el portal.
UPDATE "ordenes_servicio" SET "solicitada_por_cliente" = true
WHERE "observaciones" LIKE 'Solicitada desde el portal%';
