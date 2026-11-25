-- AlterTable
ALTER TABLE "sesiones_auth" ADD COLUMN "ultimaActividadEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "ultimaRuta" TEXT;

-- AlterTable
ALTER TABLE "usuarios" ADD COLUMN "avatarFavoritos" JSONB;
