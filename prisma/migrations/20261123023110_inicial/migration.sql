-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ADMIN', 'ASESOR', 'TECNICO');

-- CreateEnum
CREATE TYPE "TipoCliente" AS ENUM ('PERSONA', 'EMPRESA');

-- CreateEnum
CREATE TYPE "EstadoOrden" AS ENUM ('NUEVO', 'PROGRAMADO', 'EN_PROCESO', 'FINALIZADO', 'CANCELADO', 'REPROGRAMADO');

-- CreateEnum
CREATE TYPE "TipoEvidencia" AS ENUM ('ANTES', 'DESPUES', 'OTRA');

-- CreateEnum
CREATE TYPE "MetodoPago" AS ENUM ('EFECTIVO', 'TRANSFERENCIA', 'TARJETA', 'OTRO');

-- CreateEnum
CREATE TYPE "EstadoCobro" AS ENUM ('PENDIENTE', 'PAGADO');

-- CreateEnum
CREATE TYPE "EstadoReferido" AS ENUM ('PENDIENTE', 'CONTACTADO', 'CONVERTIDO', 'DESCARTADO');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "telefono" TEXT,
    "rol" "Rol" NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesiones_auth" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "usuarioId" INTEGER NOT NULL,
    "refreshTokenHash" TEXT NOT NULL,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "revocada" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sesiones_auth_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "clientes" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "tipo" "TipoCliente" NOT NULL DEFAULT 'PERSONA',
    "nombre" TEXT NOT NULL,
    "apellido" TEXT,
    "razonSocial" TEXT,
    "documento" TEXT,
    "telefono" TEXT NOT NULL,
    "correo" TEXT,
    "codigoReferido" TEXT NOT NULL,
    "aceptaContacto" BOOLEAN NOT NULL DEFAULT false,
    "consentimientoEn" TIMESTAMP(3),
    "notas" TEXT,
    "creadoPorId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "clientes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sedes" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "nombre" TEXT,
    "direccion" TEXT NOT NULL,
    "barrio" TEXT,
    "municipio" TEXT NOT NULL,
    "linkMaps" TEXT,
    "tipoLugar" TEXT,
    "contactoNombre" TEXT,
    "contactoTelefono" TEXT,
    "notas" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sedes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "servicios" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "nombre" TEXT NOT NULL,
    "descripcion" TEXT,
    "precioBase" DECIMAL(12,2),
    "frecuenciaRefuerzoDias" INTEGER,
    "requiereCertificado" BOOLEAN NOT NULL DEFAULT true,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "servicios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ordenes_servicio" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "numero" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "sedeId" INTEGER NOT NULL,
    "servicioId" INTEGER NOT NULL,
    "asesorId" INTEGER,
    "tecnicoId" INTEGER,
    "estado" "EstadoOrden" NOT NULL DEFAULT 'NUEVO',
    "fechaProgramada" TIMESTAMP(3),
    "inicioReal" TIMESTAMP(3),
    "finReal" TIMESTAMP(3),
    "observaciones" TEXT,
    "observacionFinal" TEXT,
    "valorCotizado" DECIMAL(12,2),
    "proximaVisita" TIMESTAMP(3),
    "ordenOrigenId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "ordenes_servicio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evidencias" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "ordenId" INTEGER NOT NULL,
    "tipo" "TipoEvidencia" NOT NULL DEFAULT 'OTRA',
    "ruta" TEXT NOT NULL,
    "subidaPorId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "evidencias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cobros" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "ordenId" INTEGER NOT NULL,
    "valor" DECIMAL(12,2) NOT NULL,
    "metodo" "MetodoPago",
    "estado" "EstadoCobro" NOT NULL DEFAULT 'PENDIENTE',
    "referencia" TEXT,
    "numeroFactura" TEXT,
    "pagadoEn" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cobros_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certificados" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "ordenId" INTEGER NOT NULL,
    "codigo" TEXT NOT NULL,
    "emitidoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "certificados_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "portal_tokens" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "revocadoEn" TIMESTAMP(3),
    "ultimoUsoEn" TIMESTAMP(3),
    "creadoPorId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "portal_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "valoraciones" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "ordenId" INTEGER NOT NULL,
    "conforme" BOOLEAN NOT NULL,
    "puntaje" INTEGER,
    "comentario" TEXT,
    "atendidaEn" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "valoraciones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "referidos" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "referidorId" INTEGER NOT NULL,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "estado" "EstadoReferido" NOT NULL DEFAULT 'PENDIENTE',
    "clienteConvertidoId" INTEGER,
    "recompensaEntregada" BOOLEAN NOT NULL DEFAULT false,
    "notas" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "referidos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuracion_empresa" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "nombre" TEXT NOT NULL,
    "nit" TEXT,
    "telefono" TEXT,
    "correo" TEXT,
    "direccion" TEXT,
    "logoRuta" TEXT,
    "colorPrimario" TEXT NOT NULL DEFAULT '#0F766E',
    "textoCertificado" TEXT,
    "diasVigenciaPortal" INTEGER NOT NULL DEFAULT 30,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "configuracion_empresa_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_public_id_key" ON "usuarios"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE INDEX "usuarios_rol_activo_idx" ON "usuarios"("rol", "activo");

-- CreateIndex
CREATE INDEX "usuarios_deletedAt_idx" ON "usuarios"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "sesiones_auth_public_id_key" ON "sesiones_auth"("public_id");

-- CreateIndex
CREATE INDEX "sesiones_auth_usuarioId_idx" ON "sesiones_auth"("usuarioId");

-- CreateIndex
CREATE INDEX "sesiones_auth_expiraEn_idx" ON "sesiones_auth"("expiraEn");

-- CreateIndex
CREATE UNIQUE INDEX "clientes_public_id_key" ON "clientes"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "clientes_codigoReferido_key" ON "clientes"("codigoReferido");

-- CreateIndex
CREATE INDEX "clientes_telefono_idx" ON "clientes"("telefono");

-- CreateIndex
CREATE INDEX "clientes_documento_idx" ON "clientes"("documento");

-- CreateIndex
CREATE INDEX "clientes_nombre_apellido_idx" ON "clientes"("nombre", "apellido");

-- CreateIndex
CREATE INDEX "clientes_deletedAt_idx" ON "clientes"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "sedes_public_id_key" ON "sedes"("public_id");

-- CreateIndex
CREATE INDEX "sedes_clienteId_idx" ON "sedes"("clienteId");

-- CreateIndex
CREATE INDEX "sedes_municipio_idx" ON "sedes"("municipio");

-- CreateIndex
CREATE UNIQUE INDEX "servicios_public_id_key" ON "servicios"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "servicios_nombre_key" ON "servicios"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "ordenes_servicio_public_id_key" ON "ordenes_servicio"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "ordenes_servicio_numero_key" ON "ordenes_servicio"("numero");

-- CreateIndex
CREATE INDEX "ordenes_servicio_estado_fechaProgramada_idx" ON "ordenes_servicio"("estado", "fechaProgramada");

-- CreateIndex
CREATE INDEX "ordenes_servicio_tecnicoId_fechaProgramada_idx" ON "ordenes_servicio"("tecnicoId", "fechaProgramada");

-- CreateIndex
CREATE INDEX "ordenes_servicio_clienteId_idx" ON "ordenes_servicio"("clienteId");

-- CreateIndex
CREATE INDEX "ordenes_servicio_proximaVisita_idx" ON "ordenes_servicio"("proximaVisita");

-- CreateIndex
CREATE INDEX "ordenes_servicio_deletedAt_idx" ON "ordenes_servicio"("deletedAt");

-- CreateIndex
CREATE UNIQUE INDEX "evidencias_public_id_key" ON "evidencias"("public_id");

-- CreateIndex
CREATE INDEX "evidencias_ordenId_idx" ON "evidencias"("ordenId");

-- CreateIndex
CREATE UNIQUE INDEX "cobros_public_id_key" ON "cobros"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "cobros_ordenId_key" ON "cobros"("ordenId");

-- CreateIndex
CREATE INDEX "cobros_estado_idx" ON "cobros"("estado");

-- CreateIndex
CREATE UNIQUE INDEX "certificados_public_id_key" ON "certificados"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "certificados_ordenId_key" ON "certificados"("ordenId");

-- CreateIndex
CREATE UNIQUE INDEX "certificados_codigo_key" ON "certificados"("codigo");

-- CreateIndex
CREATE UNIQUE INDEX "portal_tokens_public_id_key" ON "portal_tokens"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "portal_tokens_tokenHash_key" ON "portal_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "portal_tokens_clienteId_idx" ON "portal_tokens"("clienteId");

-- CreateIndex
CREATE INDEX "portal_tokens_expiraEn_idx" ON "portal_tokens"("expiraEn");

-- CreateIndex
CREATE UNIQUE INDEX "valoraciones_public_id_key" ON "valoraciones"("public_id");

-- CreateIndex
CREATE UNIQUE INDEX "valoraciones_ordenId_key" ON "valoraciones"("ordenId");

-- CreateIndex
CREATE INDEX "valoraciones_conforme_atendidaEn_idx" ON "valoraciones"("conforme", "atendidaEn");

-- CreateIndex
CREATE UNIQUE INDEX "referidos_public_id_key" ON "referidos"("public_id");

-- CreateIndex
CREATE INDEX "referidos_referidorId_idx" ON "referidos"("referidorId");

-- CreateIndex
CREATE INDEX "referidos_estado_idx" ON "referidos"("estado");

-- AddForeignKey
ALTER TABLE "sesiones_auth" ADD CONSTRAINT "sesiones_auth_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "clientes" ADD CONSTRAINT "clientes_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sedes" ADD CONSTRAINT "sedes_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_servicio" ADD CONSTRAINT "ordenes_servicio_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_servicio" ADD CONSTRAINT "ordenes_servicio_sedeId_fkey" FOREIGN KEY ("sedeId") REFERENCES "sedes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_servicio" ADD CONSTRAINT "ordenes_servicio_servicioId_fkey" FOREIGN KEY ("servicioId") REFERENCES "servicios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_servicio" ADD CONSTRAINT "ordenes_servicio_asesorId_fkey" FOREIGN KEY ("asesorId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_servicio" ADD CONSTRAINT "ordenes_servicio_tecnicoId_fkey" FOREIGN KEY ("tecnicoId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ordenes_servicio" ADD CONSTRAINT "ordenes_servicio_ordenOrigenId_fkey" FOREIGN KEY ("ordenOrigenId") REFERENCES "ordenes_servicio"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidencias" ADD CONSTRAINT "evidencias_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "ordenes_servicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evidencias" ADD CONSTRAINT "evidencias_subidaPorId_fkey" FOREIGN KEY ("subidaPorId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cobros" ADD CONSTRAINT "cobros_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "ordenes_servicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certificados" ADD CONSTRAINT "certificados_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "ordenes_servicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portal_tokens" ADD CONSTRAINT "portal_tokens_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "clientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "portal_tokens" ADD CONSTRAINT "portal_tokens_creadoPorId_fkey" FOREIGN KEY ("creadoPorId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "valoraciones" ADD CONSTRAINT "valoraciones_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "ordenes_servicio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referidos" ADD CONSTRAINT "referidos_referidorId_fkey" FOREIGN KEY ("referidorId") REFERENCES "clientes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "referidos" ADD CONSTRAINT "referidos_clienteConvertidoId_fkey" FOREIGN KEY ("clienteConvertidoId") REFERENCES "clientes"("id") ON DELETE SET NULL ON UPDATE CASCADE;
