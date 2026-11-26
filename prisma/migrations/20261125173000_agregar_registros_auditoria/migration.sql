-- CreateEnum
CREATE TYPE "AccionAuditoria" AS ENUM ('CREAR', 'ACTUALIZAR', 'ELIMINAR', 'ESTADO', 'LOGIN', 'LOGOUT');

-- CreateTable
CREATE TABLE "registros_auditoria" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "usuarioNombre" TEXT NOT NULL,
    "usuarioRol" "Rol" NOT NULL,
    "accion" "AccionAuditoria" NOT NULL,
    "modulo" TEXT NOT NULL,
    "entidadTipo" TEXT NOT NULL,
    "entidadId" TEXT NOT NULL,
    "entidadEtiqueta" TEXT NOT NULL,
    "resumen" TEXT NOT NULL,
    "antes" JSONB,
    "despues" JSONB,
    "ip" TEXT NOT NULL,
    "fechaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "registros_auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "registros_auditoria_public_id_key" ON "registros_auditoria"("public_id");

-- CreateIndex
CREATE INDEX "registros_auditoria_fechaEn_idx" ON "registros_auditoria"("fechaEn");

-- CreateIndex
CREATE INDEX "registros_auditoria_modulo_accion_idx" ON "registros_auditoria"("modulo", "accion");

-- CreateIndex
CREATE INDEX "registros_auditoria_usuarioId_fechaEn_idx" ON "registros_auditoria"("usuarioId", "fechaEn");

-- AddForeignKey
ALTER TABLE "registros_auditoria" ADD CONSTRAINT "registros_auditoria_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;
