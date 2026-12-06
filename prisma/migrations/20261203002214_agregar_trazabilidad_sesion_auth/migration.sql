-- AlterTable
ALTER TABLE "sesiones_auth" ADD COLUMN     "cerradaEn" TIMESTAMP(3),
ADD COLUMN     "dispositivo" VARCHAR(200),
ADD COLUMN     "ip" VARCHAR(64);
