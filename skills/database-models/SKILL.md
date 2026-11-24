---
name: database-models
description: Reglas para cambiar el modelo de datos de la plantilla de fumigación (prisma/schema.prisma), crear migraciones, seeds e índices, y decidir qué slice es dueño de cada tabla. Úsalo siempre que necesites agregar o modificar una tabla, columna, enum, relación o índice, que tengas que correr o escribir una migración, o que dudes de dónde va un dato, aunque el cambio parezca de una sola columna.
---

# Modelo de datos

El esquema está en `prisma/schema.prisma` (13 tablas) y **solo lo edita el orquestador**. Un subagente que necesita un cambio lo propone en `docs/cambios-schema.md`:

```md
## <slice>: <resumen en una línea>
- Cambio: <tabla.columna tipo, relación, índice>
- Motivo: <qué pantalla o regla lo necesita>
- Impacto: <qué otros slices lo leen>
```

El orquestador decide, edita el esquema, genera la migración y avisa.

## Para el orquestador: aplicar un cambio

```bash
pnpm prisma migrate dev --name <verbo_objeto>     # crea la migración y regenera el cliente
pnpm prisma generate                              # solo regenerar el cliente
pnpm prisma migrate deploy                        # en producción: aplica las pendientes, sin crear
```

Usa **Prisma 7** (`prisma@7`). La URL de conexión está en `prisma.config.ts`, no en el esquema. Con Supabase, las migraciones se corren con la conexión directa; la aplicación usa el pooler.

Pasos de cada cambio:
1. Editar `schema.prisma` (y comentar el motivo si no es obvio).
2. `pnpm prisma migrate dev --name <nombre>`.
3. **Leer el SQL generado** en `prisma/migrations/`. Si borra una columna o cambia un tipo, hay riesgo de perder datos.
4. Actualizar el seed si aplica, y los tests de los repositorios afectados.
5. Un cambio de esquema por migración, con un nombre que lo describa (`agregar_prioridad_a_ordenes`).

Nunca se edita una migración ya aplicada en una instalación de cliente. Si estaba mal, se crea otra que la corrija.

## Convenciones

| Tema | Regla |
|---|---|
| Nombres de modelo | `PascalCase` en español y singular: `OrdenServicio`, `Cliente` |
| Nombres de tabla | `@@map("snake_case_plural")`: `ordenes_servicio` |
| Claves | `id Int @id @default(autoincrement())` para PK/FK internas + `publicId String @unique @default(uuid(4)) @map("public_id") @db.Uuid` para exponer hacia afuera. La excepción es `ConfiguracionEmpresa` (`Int`, fila única `id = 1`) |
| Número visible de orden | `numero Int @unique @default(autoincrement())`; el `id` nunca se muestra |
| Dinero | `Decimal @db.Decimal(12, 2)`. Nunca `Float` |
| Fechas | `DateTime` en UTC; `createdAt` y `updatedAt` en todas las tablas con ciclo de vida |
| Borrado | Lógico (`deletedAt`) en `Usuario`, `Cliente` y `OrdenServicio`. En el resto se desactiva (`activo`) o se borra de verdad |
| Enums | Valores en `MAYUSCULAS_CON_GUION_BAJO`. Agregar un valor es seguro; quitar o renombrar exige migración de datos |
| Relaciones | Siempre con `onDelete` explícito: `Cascade` si el hijo no existe sin el padre, `SetNull` si es opcional, `Restrict` si no debe borrarse |
| Textos libres | `String?`. Los campos que el sistema usa para decidir son enums, no texto |

## Índices

Crea un índice cuando una pantalla filtra u ordena por esa columna con frecuencia:
- Todas las claves foráneas que se consultan (`@@index([clienteId])`).
- Combinaciones de las vistas principales: `[estado, fechaProgramada]` para la agenda, `[tecnicoId, fechaProgramada]` para "mis órdenes".
- Columnas de búsqueda: `telefono`, `documento`, `[nombre, apellido]`.

No indexes "por si acaso": cada índice hace más lentas las escrituras.

## Dueño de cada tabla

Cada tabla pertenece a **un** slice (mapa en `docs/slices.md`). Solo ese slice escribe en ella.

- Otro slice puede **leer** sus filas desde su propio repositorio para armar una proyección (listar órdenes con el nombre del cliente).
- Las claves foráneas entre tablas de slices distintos existen en la BD, pero el código del dominio solo maneja **ids**.
- Si dos slices necesitan escribir lo mismo, la tabla está mal ubicada: consulta al orquestador.

## Datos de ejemplo (`prisma/seed.ts`)

El seed es idempotente (`upsert`) y crea:
- Un usuario `ADMIN` con correo y contraseña tomados de variables de entorno (`SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`). Nunca una contraseña fija en el código.
- La fila `ConfiguracionEmpresa` con `id = 1`.
- Tres servicios de ejemplo.

Los datos de prueba para desarrollo van en un seed aparte (`seed.dev.ts`) que no se entrega al cliente.

## Entre el enum `Rol` y el código

`Rol` existe dos veces: en `schema.prisma` y en `src/shared/application/actor.ts` (para que el dominio no dependa de Prisma). Un test en `shared/infrastructure` compara ambas listas y falla si se desincronizan. Al cambiar roles, se actualizan los dos.

## Protección de datos (Ley 1581)

- `Cliente.aceptaContacto` y `consentimientoEn` se guardan siempre juntos.
- No se guardan documentos de identidad en texto sin necesidad: `documento` es opcional.
- `passwordHash` y `tokenHash` nunca salen en una respuesta de la API ni en un log.
- Las evidencias (fotos) se sirven con URL firmadas o tras autenticar, no públicas.

## Errores comunes

- Editar `schema.prisma` desde un slice sin pasar por el orquestador.
- Usar `Float` para dinero.
- Una relación sin `onDelete` explícito.
- Un enum con valores en minúscula o con espacios.
- Una migración "de limpieza" que mezcla varios cambios.
- Guardar datos de otro slice duplicados "para ir más rápido": se consulta por puerto.
