-- AlterTable
ALTER TABLE "sedes" ADD COLUMN     "areaM2" INTEGER;

-- AlterTable
ALTER TABLE "servicios" DROP COLUMN "precioBase",
ADD COLUMN     "precioMaxM2" DECIMAL(12,2),
ADD COLUMN     "precioMinM2" DECIMAL(12,2);
