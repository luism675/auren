-- CreateIndex
CREATE INDEX "sesiones_auth_refreshTokenHash_idx" ON "sesiones_auth"("refreshTokenHash");

-- CreateIndex
CREATE INDEX "ordenes_servicio_fechaProgramada_idx" ON "ordenes_servicio"("fechaProgramada");

-- CreateIndex
CREATE INDEX "ordenes_servicio_ordenOrigenId_idx" ON "ordenes_servicio"("ordenOrigenId");
