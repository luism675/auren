# Propuestas de cambios al esquema (`prisma/schema.prisma`)

Registro de ajustes propuestos desde los slices durante la fase frontend-first para aplicar en el esquema cuando se conecte la base de datos.

## audit: tabla de auditoría de cambios y borrados
- Cambio: nuevo modelo `RegistroAuditoria` (`@@map("registros_auditoria")`) con `id Int @id @default(autoincrement())`, `publicId String @unique @default(uuid(4)) @map("public_id") @db.Uuid`, `usuarioId Int?`, `accion AccionAuditoria` (`CREAR | ACTUALIZAR | ELIMINAR | ESTADO | LOGIN | LOGOUT`), `modulo String`, `entidadTipo String`, `entidadId String`, `entidadEtiqueta String`, `resumen String`, `antes Json?`, `despues Json?`, `ip String?`, `createdAt DateTime @default(now())` e índices `[createdAt]` y `[usuarioId, createdAt]`.
- Motivo: la vista `/auditoria` necesita trazabilidad inmutable de creaciones, modificaciones, cambios de estado y borrados (lógicos o físicos) con vista `Antes / Después`, nunca exponiendo `passwordHash` ni `tokenHash`.
- Impacto: lo alimenta el bus de eventos / casos de uso de `identity`, `customers`, `catalog`, `workorders` y `billing`; lectura exclusiva de `audit`.

## identity (para `audit`): trazabilidad de cierre y duración de sesiones
- Cambio: agregar a `SesionAuth` las columnas `cerradaEn DateTime?`, `ultimoAccesoEn DateTime?`, `ip String?` y `dispositivo String?`.
- Motivo: calcular hora de inicio (`createdAt`), hora de salida (`cerradaEn` o vencimiento), tiempo en el sistema y sesiones activas en la pestaña "Sesiones y tiempo" de `/auditoria`.
- Impacto: `identity` escribe las marcas de tiempo en login/refresh/logout; `audit` las lee por puerto de consulta.

## billing: confirmación de cobertura del esquema actual
- Cambio: ninguno requerido.
- Motivo: el modelo `Cobro` (`valor`, `metodo`, `estado` `PENDIENTE | PAGADO`, `referencia`, `numeroFactura`, `pagadoEn`) junto con `OrdenServicio.valorCotizado` cubre los tres estados visibles en `/contabilidad`: **En caja (`PAGADO`)**, **Por cobrar (`PENDIENTE`)** y **Solo cotizado (`valorCotizado` en órdenes no finalizadas)**.
- Impacto: `billing` es dueño exclusivo de `cobros` y consulta solo lectura de `ordenes_servicio` para la proyección de cotizados.

## settings: política de tratamiento de datos personales (Ley 1581)
- Cambio: agregar a `ConfiguracionEmpresa` las columnas opcionales `politicaDatosUrl String?`, `correoHabeasData String?` y `avisoTratamientoDatos String?`.
- Motivo: dejar explícito en el portal del cliente y en la autorización de contacto quién es la empresa Responsable del Tratamiento de los datos personales y su canal de Hábeas Data, desvinculando al proveedor de la plantilla.
- Impacto: `settings` los administra y expone vía `ConfiguracionQuery`; `portal` y `customers` los leen para mostrar el aviso al cliente final.

## customers: ficha, edición con múltiples sedes y archivado (soft delete)
- Cambio: ninguno requerido.
- Motivo: `Cliente` y `Sede` ya cubren los datos, las sedes múltiples, `Sede.activa` y `Cliente.deletedAt` (con índice `[deletedAt]`). Las sedes y clientes con historial no se borran físicamente por las restricciones `onDelete: Restrict` con `OrdenServicio`; las sedes se desactivan y los clientes se archivan.
- Impacto: `customers` expone `PATCH /api/clientes/:id` (sincronización del agregado) y `DELETE /api/clientes/:id` (`ArchivarCliente`, soft delete).
