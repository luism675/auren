# AGENTS.md

Reglas para el orquestador y los subagentes que construyen esta plantilla. Léelo completo antes de escribir código.

## Contexto

Sistema de gestión para empresas de fumigación (Colombia). Se vende como copia de software, una instalación por empresa, **sin multi-tenancy**. Stack, estructura y reglas de arquitectura en `README.md`. Catálogo de slices en `docs/slices.md`. Modelo de datos en `prisma/schema.prisma`.

Antes de empezar una tarea, carga el skill que corresponda:

- Backend de un slice → `skills/backend-slice/SKILL.md`
- Interfaz de un slice → `skills/frontend-slice/SKILL.md`
- Cambios al esquema o migraciones → `skills/database-models/SKILL.md`

## Reglas duras

1. **Un slice, un dueño.** Cada subagente escribe solo dentro de `src/modules/<su-slice>/`. Si necesita algo de otro slice, lo pide por su `index.ts` (puerto de consulta o evento); no edita sus archivos.
2. **Entre slices solo se importa por `index`, `contracts`, `server` o `ui`.** Nunca por `domain/`, `application/`, `infrastructure/` ni `presentation/` de otro slice. ESLint lo verifica.
3. **`prisma/schema.prisma` lo edita solo el orquestador.** Un subagente que necesite una columna o tabla escribe su propuesta en `docs/cambios-schema.md` (slice, cambio, motivo) y sigue con otra parte de su trabajo.
4. **`src/shared/` lo edita solo el orquestador.** Un subagente lo usa, no lo modifica.
5. **La UI habla con el backend solo por HTTP** (`/api/...`). Nada de importar casos de uso desde componentes.
6. **El dominio no conoce frameworks.** Sin Prisma, Next, React ni zod dentro de `domain/`.
7. **Sin dependencias nuevas** sin aprobación del orquestador. Si hace falta una, propónla con una línea de motivo.
8. **No hay `tenantId`.** Si algo parece pedirlo, es un error de diseño: consulta al orquestador.
9. **Dinero con `Decimal(12,2)` en la BD**, y `number` en pesos colombianos (sin centavos) en el dominio y los contratos. Nunca `Float`.
10. **Nada de secretos en el código.** Todo por variables de entorno, y se documentan en `.env.example`.

## Convenciones

- **Idioma:** términos del negocio en español (`Cliente`, `OrdenServicio`, `crearOrden`); términos técnicos en inglés (`repository`, `handler`). Textos de la interfaz en español de Colombia, trato de "tú" en el panel y de "usted" en el portal del cliente.
- **Archivos:** `kebab-case`. Un caso de uso por archivo, con el nombre del verbo (`crear-servicio.ts` → clase `CrearServicio`).
- **Fechas:** se guardan en UTC y se muestran en `America/Bogota`.
- **Errores:** se lanzan `DomainError` (`shared/domain/errors.ts`); el handler los traduce a HTTP. No se devuelven códigos a mano.
- **Autorización:** el handler obtiene el `Actor` de la sesión y el caso de uso valida el rol. Nunca confiar en que la UI oculta un botón.

## Cómo trabaja el orquestador

### Fase 0: base (orquestador, sin paralelizar)

1. Crear el proyecto Next.js, instalar dependencias y configurar ESLint, Prettier y Vitest (ver `README.md`).
2. Dejar listo `src/shared/` completo: `EventBus`, `FileStorage`, cliente de Prisma, `api-client.ts` y componentes base de UI.
3. Crear la primera migración y un `prisma/seed.ts` (administrador, `ConfiguracionEmpresa` con `id = 1` y 3 servicios de ejemplo). Agregar el test que compara el enum `Rol` de Prisma con `ROLES` de `shared/application/actor.ts`.
4. **Slice piloto: `catalog`.** Completar su infraestructura, `server.ts` y `ui.ts` siguiendo los skills, hasta que sea el ejemplo a copiar. Revisar el resultado antes de lanzar más agentes.

### Fases siguientes

| Fase | Slices (en paralelo dentro de la fase) | Depende de |
|---|---|---|
| 1 | `identity` | Fase 0 |
| 2 | `customers`, `settings` | `identity` |
| 3 | `workorders` | `customers`, `catalog` |
| 4 | `billing`, `certificates` | `workorders` |
| 5 | `retention`, `portal` | `workorders`, `customers`, `certificates` |
| 6 | `dashboard` | todos los anteriores |

Antes de lanzar una fase, el orquestador define los **contratos**: qué exporta el `index.ts` de cada slice de la fase anterior (puertos de consulta y eventos). Los subagentes de la fase nueva programan contra esos contratos, no contra el código interno.

### Instrucción tipo para un subagente

> Eres el dueño del slice `<slice>`. Lee `AGENTS.md` y `docs/slices.md` (sección `<slice>`). Carga los skills `backend-slice` y `frontend-slice`. Escribe solo en `src/modules/<slice>/`. Entrega: casos de uso con tests, repositorios de Prisma, handlers en `server.ts`, páginas en `ui.ts` y el `index.ts` con lo que otros slices pueden usar. Si necesitas cambios en el esquema, anótalos en `docs/cambios-schema.md`. Termina cuando se cumpla la definición de terminado.

## Definición de terminado (por slice)

- [ ] Todos los casos de uso de `docs/slices.md` están implementados, cada uno con su test en `application/` usando repositorios en memoria.
- [ ] `pnpm vitest run`, `pnpm tsc --noEmit` y `pnpm lint` pasan sin errores.
- [ ] No hay importaciones prohibidas entre slices.
- [ ] Todos los endpoints validan la entrada con zod y comprueban el rol.
- [ ] Las pantallas tienen estado de carga, vacío y error, y se ven bien en un celular.
- [ ] `index.ts` exporta solo lo que otros slices necesitan, y está documentado con un comentario de una línea por cada export.
- [ ] Ningún archivo supera unas 300 líneas; si pasa, se divide.

## Revisión del orquestador (antes de integrar un slice)

1. Leer `index.ts`: ¿expone lo mínimo?
2. Buscar importaciones cruzadas y accesos a tablas de otros slices con escritura.
3. Revisar que cada endpoint tenga control de rol.
4. Ejecutar los tests y probar el flujo a mano.
5. Aplicar los cambios de `docs/cambios-schema.md` aprobados y regenerar el cliente de Prisma.

## Lo que NO se construye en el núcleo

Nómina y comisiones, consignaciones y anticipos, inventario y proveedores, contratos y planes de cliente, GPS, facturación electrónica, pagos en línea, chat, puntos o recompensas automáticas, multi-empresa y suscripciones. Si el cliente piloto pide algo de esto, se crea un slice nuevo en una fase posterior.
