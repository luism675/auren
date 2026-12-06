-- CreateTable
CREATE TABLE "abonos_cobro" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "cobroId" INTEGER NOT NULL,
    "monto" DECIMAL(12,2) NOT NULL,
    "metodo" "MetodoPago" NOT NULL,
    "referencia" VARCHAR(80),
    "pagadoEn" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "abonos_cobro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comprobantes_cobro" (
    "id" SERIAL NOT NULL,
    "public_id" UUID NOT NULL,
    "cobroId" INTEGER NOT NULL,
    "ruta" VARCHAR(500) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "comprobantes_cobro_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "abonos_cobro_public_id_key" ON "abonos_cobro"("public_id");

-- CreateIndex
CREATE INDEX "abonos_cobro_cobroId_idx" ON "abonos_cobro"("cobroId");

-- CreateIndex
CREATE UNIQUE INDEX "comprobantes_cobro_public_id_key" ON "comprobantes_cobro"("public_id");

-- CreateIndex
CREATE INDEX "comprobantes_cobro_cobroId_idx" ON "comprobantes_cobro"("cobroId");

-- AddForeignKey
ALTER TABLE "abonos_cobro" ADD CONSTRAINT "abonos_cobro_cobroId_fkey" FOREIGN KEY ("cobroId") REFERENCES "cobros"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comprobantes_cobro" ADD CONSTRAINT "comprobantes_cobro_cobroId_fkey" FOREIGN KEY ("cobroId") REFERENCES "cobros"("id") ON DELETE CASCADE ON UPDATE CASCADE;
