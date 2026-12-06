-- DropForeignKey
ALTER TABLE "certificados" DROP CONSTRAINT "certificados_ordenId_fkey";

-- AlterTable
ALTER TABLE "configuracion_empresa" DROP COLUMN "textoCertificado";

-- AlterTable
ALTER TABLE "servicios" DROP COLUMN "requiereCertificado";

-- DropTable
DROP TABLE "certificados";

