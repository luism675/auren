# Catálogo de slices

Cada slice es una carpeta en `src/modules/<slice>/` con un único dueño. Para cada uno: qué tablas son suyas (las únicas que escribe), qué casos de uso tiene, qué expone a los demás y de quién depende.

**Roles:** `ADMIN` (todo), `ASESOR` (clientes, órdenes, cobros, retención), `TECNICO` (solo sus órdenes del día).

**Convención de endpoints:** REST bajo `/api`, JSON, errores como `{ error: { code, message, details? } }`. Listados con `?q=`, filtros y `?page=&pageSize=`.

## Mecanismos entre slices

- **Puerto de consulta:** interfaz de solo lectura que un slice exporta en su `index.ts` (por ejemplo `ClientesQuery`). Otro slice la usa para leer sin conocer tablas ni repositorios.
- **Evento:** el único del núcleo es `OrdenFinalizada` (`{ ordenId, clienteId, valorCotizado, requiereCertificado }`), publicado por `workorders` en el `EventBus` en proceso. Lo escuchan `billing` y `certificates`.
- **Lecturas con join:** un repositorio puede leer tablas de otro slice para armar una proyección (por ejemplo, listar órdenes con el nombre del cliente), pero **nunca escribe** en ellas.

---

## 1. identity

Usuarios, roles y sesión.

- **Tablas:** `Usuario`, `SesionAuth`
- **Casos de uso:** `IniciarSesion`, `RefrescarSesion`, `CerrarSesion`, `ObtenerUsuarioActual`, `CrearUsuario`, `ActualizarUsuario`, `DesactivarUsuario`, `CambiarPassword`, `ListarUsuarios`
- **Endpoints:** `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET|POST /api/usuarios`, `PATCH /api/usuarios/:id`
- **Pantallas:** `/login`, `/usuarios` (solo admin), cambio de contraseña
- **Expone (`index.ts`):** `requireRole(req, roles): Promise<Actor>`, `getActor(req)`, `UsuariosQuery` (`listarTecnicos()`, `obtenerNombre(id)`)
- **Notas:** contraseñas con argon2id; refresco rotativo (cada refresh invalida el anterior); cookies `httpOnly`, `secure`, `sameSite=lax`; límite de intentos de inicio de sesión.
- **Depende de:** `shared`

## 2. customers

Clientes y sedes.

- **Tablas:** `Cliente`, `Sede`
- **Casos de uso:** `CrearCliente` (genera `codigoReferido`), `ActualizarCliente`, `ArchivarCliente`, `BuscarClientes`, `ObtenerCliente`, `AgregarSede`, `ActualizarSede`, `DesactivarSede`, `RegistrarConsentimiento`
- **Endpoints:** `GET|POST /api/clientes`, `GET|PATCH|DELETE /api/clientes/:id`, `POST /api/clientes/:id/sedes`, `PATCH /api/sedes/:id`
- **Pantallas:** `/clientes` (búsqueda por nombre, teléfono o documento), `/clientes/nuevo`, `/clientes/[id]` (datos, sedes, historial de órdenes)
- **Expone:** `ClientesQuery` (`obtenerResumen(id)`, `existePorTelefono(tel)`, `obtenerSede(id)`), tipos de `contracts`
- **Notas:** un teléfono repetido avisa pero no bloquea; `aceptaContacto` y `consentimientoEn` se guardan juntos (Ley 1581).
- **Depende de:** `shared`, `identity`

## 3. catalog

Servicios que ofrece la empresa.

- **Tablas:** `Servicio`
- **Casos de uso:** `CrearServicio` (ya implementado como referencia), `ActualizarServicio`, `DesactivarServicio`, `ListarServicios`
- **Endpoints:** `GET|POST /api/servicios`, `PATCH /api/servicios/:id`
- **Pantallas:** `/servicios`
- **Expone:** `ServiciosQuery` (`obtener(id)`, `listarActivos()`)
- **Notas:** `frecuenciaRefuerzoDias` sirve para sugerir `proximaVisita`; no se borran servicios, se desactivan.
- **Depende de:** `shared`, `identity`

## 4. workorders

El corazón del sistema: órdenes, agenda y vista del técnico.

- **Tablas:** `OrdenServicio`, `Evidencia`
- **Máquina de estados** (en `domain`):
  ```
  NUEVO ──► PROGRAMADO ──► EN_PROCESO ──► FINALIZADO
    │           │  ▲            │
    │           ▼  │            ▼
    │       REPROGRAMADO    (solo FINALIZADO es final)
    └──► CANCELADO  ◄── desde NUEVO, PROGRAMADO o REPROGRAMADO
  ```
  `FINALIZADO` y `CANCELADO` no admiten más cambios. `EN_PROCESO` exige técnico asignado.
- **Casos de uso:** `CrearOrden`, `AsignarTecnico`, `ProgramarOrden`, `ReprogramarOrden`, `IniciarOrden`, `FinalizarOrden` (guarda `observacionFinal`, calcula `proximaVisita` y publica `OrdenFinalizada`), `CancelarOrden`, `SubirEvidencia`, `ListarOrdenes`, `ObtenerOrden`, `ObtenerAgenda`, `ListarMisOrdenes`, `CrearOrdenRefuerzo`, `CrearOrdenDesdePortal` (estado `NUEVO`, observación "Solicitada desde el portal")
- **Endpoints:** `GET|POST /api/ordenes`, `GET|PATCH /api/ordenes/:id`, `POST /api/ordenes/:id/{asignar|programar|reprogramar|iniciar|finalizar|cancelar}`, `POST /api/ordenes/:id/evidencias`, `GET /api/agenda?fecha=&tecnicoId=`, `GET /api/mis-ordenes`
- **Pantallas:** `/ordenes` (filtros por estado, fecha, técnico), `/ordenes/nueva`, `/ordenes/[id]`, `/agenda`, y la vista móvil del técnico en `/tecnico` (órdenes del día, iniciar, finalizar, fotos)
- **Expone:** `OrdenesQuery` (`obtenerDetalle(id)`, `listarPorCliente(clienteId)`, `listarProximasVisitas({ hasta })`), evento `OrdenFinalizada`, `CrearOrdenDesdePortal` (puerto de comando)
- **Notas:** el técnico solo ve y modifica sus órdenes; las evidencias pasan por `FileStorage` y se reducen en el navegador antes de subir.
- **Depende de:** `shared`, `identity`, `customers`, `catalog`

## 5. billing

Cobro por orden.

- **Tablas:** `Cobro`
- **Casos de uso:** `CrearCobroAlFinalizarOrden` (reacciona a `OrdenFinalizada`, valor = `valorCotizado`), `RegistrarPago` (método, referencia, fecha), `ActualizarNumeroFactura`, `ListarCobros` (por estado y rango de fechas), `ObtenerCobroPorOrden`
- **Endpoints:** `GET /api/cobros`, `GET /api/ordenes/:id/cobro`, `POST /api/cobros/:id/pago`, `PATCH /api/cobros/:id`
- **Pantallas:** `/cobros` (pendientes primero), panel de cobro dentro de la orden
- **Expone:** `CobrosQuery` (`obtenerTotales(rango)`, `obtenerPorOrden(id)`)
- **Notas:** solo `ADMIN` y `ASESOR`. Un cobro `PAGADO` no se edita; si hay error se corrige con una nota del administrador (fuera del núcleo).
- **Depende de:** `shared`, `identity`, `workorders` (evento)

## 6. certificates

Certificado de servicio en PDF.

- **Tablas:** `Certificado`
- **Casos de uso:** `EmitirCertificadoAlFinalizarOrden` (reacciona a `OrdenFinalizada` si `requiereCertificado`; genera `codigo` corto y único), `GenerarCertificadoPdf`, `ValidarCertificadoPorCodigo` (público)
- **Endpoints:** `GET /api/ordenes/:id/certificado.pdf`, `GET /api/public/certificados/:codigo`
- **Pantallas:** botón "Descargar certificado" en la orden; página pública `/verificar/[codigo]`
- **Expone:** `CertificadosQuery` (`obtenerPorOrden(id)`, `urlPdf(ordenId)`)
- **Notas:** el PDF se genera al pedirlo (no se guarda el archivo) con datos de `ConfiguracionEmpresa`, cliente, sede, servicio y técnico. La validación pública devuelve solo los datos mínimos (empresa, fecha, servicio, estado), nunca teléfono ni dirección completa.
- **Depende de:** `shared`, `identity`, `workorders`, `customers`, `settings`

## 7. retention

Lo que ayuda al asesor a conservar clientes.

- **Tablas:** `Valoracion`, `Referido`
- **Casos de uso:** `RegistrarValoracion`, `MarcarValoracionAtendida`, `ListarValoracionesPendientes` (no conformes o puntaje bajo, sin atender), `ListarClientesPorVencer` (usa `OrdenesQuery.listarProximasVisitas`), `RegistrarReferido`, `CambiarEstadoReferido`, `ConvertirReferido` (enlaza con el cliente nuevo), `MarcarRecompensaEntregada`, `ListarReferidos`
- **Endpoints:** `GET /api/retencion/por-vencer`, `GET /api/retencion/valoraciones`, `PATCH /api/valoraciones/:id/atender`, `GET|PATCH /api/referidos`
- **Pantallas:** `/retencion` con tres pestañas: por vencer, valoraciones, referidos
- **Expone:** `RetencionComandos` (`registrarValoracion`, `registrarReferido`) para que `portal` los use
- **Notas:** un referido solo se registra si el cliente tiene `aceptaContacto`; la recompensa la entrega el asesor a mano.
- **Depende de:** `shared`, `identity`, `workorders`, `customers`

## 8. portal

Acceso del cliente por enlace único.

- **Tablas:** `PortalToken`
- **Casos de uso:** `GenerarEnlacePortal` (asesor), `RevocarEnlace`, `ValidarToken`, `ObtenerVistaPortal`, `SolicitarServicio` (usa `CrearOrdenDesdePortal`), `ValorarServicio` y `RecomendarPersona` (delegan en `retention`)
- **Endpoints (autenticados por token, bajo `/api/portal/[token]`):** `GET /`, `GET /ordenes/:id/certificado.pdf`, `POST /valoraciones`, `POST /referidos`, `POST /solicitudes`; y para el asesor: `POST /api/clientes/:id/portal`, `DELETE /api/portal-tokens/:id`
- **Pantallas:** `/portal/[token]` (móvil primero, tono de "usted"): historial de servicios, descarga de certificados, próxima visita, validar el servicio, solicitar uno nuevo, recomendar a alguien; en el panel, botón "Enviar enlace por WhatsApp" en la ficha del cliente
- **Notas de seguridad:**
  - Token de 32 bytes aleatorios en `base64url`; en la BD solo el hash SHA-256.
  - Caduca según `ConfiguracionEmpresa.diasVigenciaPortal` y se puede revocar.
  - Respuesta con `Referrer-Policy: no-referrer`; no registrar la URL completa en logs.
  - Límite de solicitudes por token y por IP.
  - Mensajes de error idénticos para token inexistente, vencido o revocado.
  - El cliente solo ve sus propios datos.
- **Depende de:** `shared`, `customers`, `workorders`, `certificates`, `retention`, `settings`

## 9. dashboard

Resumen en solo lectura.

- **Tablas:** ninguna
- **Casos de uso:** `ObtenerResumen` (servicios de hoy y del mes por estado, total de pagos pendientes, cantidad de clientes por vencer, valoraciones sin atender)
- **Endpoints:** `GET /api/dashboard`
- **Pantallas:** `/resumen` (inicio del panel)
- **Notas:** solo usa puertos de consulta (`OrdenesQuery`, `CobrosQuery`, `RetencionQuery`). Una sola petición, sin agregaciones pesadas. La vista se construyó primero con datos de ejemplo en `presentation/mock/`; el contrato del endpoint se define cuando exista el backend.
- **Depende de:** `workorders`, `billing`, `retention`

## 10. settings

Datos de la empresa.

- **Tablas:** `ConfiguracionEmpresa` (una sola fila, `id = 1`)
- **Casos de uso:** `ObtenerConfiguracion`, `ActualizarConfiguracion`, `SubirLogo`
- **Endpoints:** `GET|PATCH /api/configuracion`, `POST /api/configuracion/logo`
- **Pantallas:** `/configuracion`
- **Expone:** `ConfiguracionQuery` (`obtener()`)
- **Notas:** `colorPrimario` se aplica como variable CSS del tema; solo `ADMIN` edita.
- **Depende de:** `shared`, `identity`

---

## Mapa de tablas por slice

| Slice | Tablas |
|---|---|
| identity | `usuarios`, `sesiones_auth` |
| customers | `clientes`, `sedes` |
| catalog | `servicios` |
| workorders | `ordenes_servicio`, `evidencias` |
| billing | `cobros` |
| certificates | `certificados` |
| retention | `valoraciones`, `referidos` |
| portal | `portal_tokens` |
| settings | `configuracion_empresa` |
| dashboard | (ninguna) |
