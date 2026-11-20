---
name: backend-slice
description: Cómo construir el backend de un slice (módulo) de la plantilla de fumigación con arquitectura limpia, patrón repository, casos de uso, zod y Prisma. Úsalo siempre que vayas a crear o modificar entidades, reglas de negocio, casos de uso, repositorios, handlers de API (/api/...), eventos o tests de un slice dentro de src/modules/, aunque la tarea parezca pequeña, como agregar un endpoint o una validación.
---

# Backend de un slice

Referencia viva: `src/modules/catalog/` (dominio, caso de uso y test ya verificados) y `src/shared/`. **Copia su estructura y estilo.** Este skill describe lo que falta y las reglas.

## Estructura

```
src/modules/<slice>/
├── contracts.ts          schemas zod + tipos (sin código de servidor)
├── domain/               entidades, reglas, puertos (interfaces)
├── application/          un caso de uso por archivo + su .test.ts
├── infrastructure/       repositorios Prisma, adaptadores
├── composition.ts        arma los casos de uso con sus adaptadores
├── index.ts              lo que otros slices pueden usar
└── server.ts             handlers HTTP para src/app/api
```

## Las cuatro capas

| Capa | Contiene | Puede importar |
|---|---|---|
| `domain` | Entidades con sus reglas, puertos de repositorio | `shared/domain`, tipos de `contracts` (`import type`) |
| `application` | Casos de uso | `domain`, `contracts`, `shared/application`, `shared/domain` |
| `infrastructure` | Repositorios Prisma, adaptadores | `domain`, `shared/infrastructure` |
| `server.ts`, `composition.ts` | Handlers y conexión | todo lo anterior |

El dominio **nunca** importa Prisma, Next, React ni zod.

## Receta: agregar un caso de uso

### 1. Contrato (`contracts.ts`)

Schema zod y tipos. Es lo único que comparten UI y backend.

```ts
export const crearServicioSchema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres"),
  precioBase: z.number().nonnegative().nullable().default(null),
  // ...
});
export type CrearServicioInput = z.input<typeof crearServicioSchema>;   // lo que envía el formulario
export type CrearServicioDto = z.output<typeof crearServicioSchema>;    // lo que recibe el caso de uso
```

### 2. Entidad y puerto (`domain/`)

La entidad protege sus reglas: se crea con un método estático que valida, y se reconstruye con `restaurar` sin volver a validar. El puerto es una interfaz con **lenguaje del negocio**, no del ORM.

```ts
export interface ServicioRepository {
  guardar(servicio: Servicio): Promise<void>;
  buscarPorId(id: string): Promise<Servicio | null>;
  buscarPorNombre(nombre: string): Promise<Servicio | null>;
  listar(filtros: { soloActivos: boolean }): Promise<Servicio[]>;
}
```

Evita `findMany(args)` o `where` de Prisma en el puerto. Si una pantalla necesita un listado con filtros especiales, define un método con nombre propio (`listarParaAgenda(fecha, tecnicoId)`).

### 3. Caso de uso (`application/`)

Una clase, un método `ejecutar(dto, actor)`, dependencias por constructor. Comprueba el rol, aplica la regla, llama al repositorio y devuelve un DTO (nunca la entidad).

```ts
export class CrearServicio {
  constructor(private readonly repo: ServicioRepository, private readonly ids: IdGenerator) {}

  async ejecutar(dto: CrearServicioDto, actor: Actor): Promise<ServicioDto> {
    if (actor.rol !== "ADMIN") throw new ForbiddenError("Solo un administrador puede crear servicios");
    if (await this.repo.buscarPorNombre(dto.nombre)) throw new ConflictError(`Ya existe un servicio llamado "${dto.nombre}"`);
    const servicio = Servicio.crear({ id: this.ids.nuevo(), ...dto });
    await this.repo.guardar(servicio);
    return servicio.toDto();
  }
}
```

### 4. Repositorio de Prisma (`infrastructure/`)

Implementa el puerto. Mapea entre la fila de la BD y la entidad. Es el **único** lugar donde aparece Prisma.

```ts
import { prisma } from "@/shared/infrastructure/prisma/client";

export class PrismaServicioRepository implements ServicioRepository {
  async guardar(servicio: Servicio) {
    const d = servicio.toDto();
    const datos = {
      nombre: d.nombre,
      descripcion: d.descripcion,
      precioBase: d.precioBase,                       // number → Decimal: Prisma lo acepta
      frecuenciaRefuerzoDias: d.frecuenciaRefuerzoDias,
      requiereCertificado: d.requiereCertificado,
      activo: d.activo,
    };
    await prisma.servicio.upsert({ where: { id: d.id }, create: { id: d.id, ...datos }, update: datos });
  }

  async buscarPorId(id: string) {
    const fila = await prisma.servicio.findUnique({ where: { id } });
    return fila ? this.aEntidad(fila) : null;
  }

  // ...

  private aEntidad(fila: { id: string; nombre: string; descripcion: string | null; precioBase: { toNumber(): number } | null;
    frecuenciaRefuerzoDias: number | null; requiereCertificado: boolean; activo: boolean }) {
    return Servicio.restaurar({ ...fila, precioBase: fila.precioBase?.toNumber() ?? null });
  }
}
```

Reglas del repositorio:
- Los `Decimal` se convierten con `.toNumber()` al entrar y se pasan como `number` al salir.
- Si un método hace varios cambios que deben ir juntos, usa **una sola** llamada a `prisma.$transaction` dentro del método. No expongas transacciones en el puerto.
- Las entidades con borrado lógico filtran `deletedAt: null` por defecto.
- El repositorio escribe **solo las tablas de su slice**. Puede leer otras para proyecciones.

### 5. Composición (`composition.ts`)

Conecta puertos con adaptadores. Un solo lugar; los handlers y `index.ts` lo usan.

```ts
import { UuidGenerator } from "@/shared/application/id-generator";

export function makeCatalog() {
  const repo = new PrismaServicioRepository();
  const ids = new UuidGenerator();
  return { crearServicio: new CrearServicio(repo, ids) /* , otros casos de uso */ };
}
```

### 6. Handler HTTP (`server.ts`)

Delgado: autenticar, validar, ejecutar, responder. Sin reglas de negocio.

```ts
import { handle, json, readJson } from "@/shared/presentation/http";
import { requireRole } from "@/modules/identity";
import { crearServicioSchema } from "./contracts";
import { makeCatalog } from "./composition";

export const servicios = {
  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const dto = crearServicioSchema.parse(await readJson(req));
    return json(await makeCatalog().crearServicio.ejecutar(dto, actor), 201);
  }),
};
```

Y la ruta de Next solo re-exporta:

```ts
// src/app/api/servicios/route.ts
import { servicios } from "@/modules/catalog/server";
export const POST = servicios.POST;
```

`handle` traduce `ZodError` a 422 y cada `DomainError` a su código HTTP (404, 409, 403, 401). No captures errores a mano en el handler.

### 7. Test (`application/*.test.ts`)

Se prueba el **caso de uso** con el repositorio en memoria, no Prisma. Ver `crear-servicio.test.ts`. Mínimo por caso de uso: el camino feliz, cada regla que lanza error y el control de rol.

Cada repositorio de Prisma tiene su gemelo en memoria (`infrastructure/in-memory-*.ts`), solo para tests.

## Comunicación entre slices

**Leer datos de otro slice:** usa su puerto de consulta, exportado en su `index.ts`.

```ts
// en workorders/application/crear-orden.ts: recibe el puerto por constructor
constructor(private readonly clientes: ClientesQuery, /* ... */) {}
// composition.ts le pasa la implementación real: makeClientesQuery() de "@/modules/customers"
```

**Reaccionar a algo que pasó:** eventos con el `EventBus` de `shared`. El slice que publica define el evento en su `index.ts`; el que reacciona lo suscribe en su `composition.ts`. El evento lleva todo lo que los oyentes necesitan, para que no tengan que llamar de vuelta.

**Exportar lo propio** (`index.ts`): solo tipos, puertos de consulta, fábricas (`makeXQuery`) y eventos. Un comentario de una línea por cada export. Nada de entidades ni repositorios.

## Seguridad

- Toda ruta, excepto las públicas del portal y de validación de certificados, empieza con `requireRole`.
- El caso de uso vuelve a comprobar el rol y la **pertenencia** (un técnico solo toca sus órdenes). No basta con comprobarlo en el handler.
- Nunca devuelvas `passwordHash`, hashes de token ni datos que el rol no deba ver.
- Valida **todo** con zod en el borde, incluidos `params` y `searchParams`.
- Los textos de error de `DomainError` son para el usuario: sin nombres de tablas ni trazas.

## Errores comunes

- Meter lógica de negocio en el handler o en el repositorio → va en la entidad o el caso de uso.
- Devolver la entidad desde el caso de uso → devuelve el DTO.
- Importar `@prisma/client` en `domain/` o `application/`.
- Usar `Float` o `number` para sumar dinero sin redondear → los totales se calculan en pesos enteros.
- Un caso de uso que llama directamente a otro slice → usa un puerto de consulta o un evento.
- Tests que dependen de la BD real.

## Antes de terminar

`pnpm vitest run && pnpm tsc --noEmit && pnpm lint` en verde, y revisa la definición de terminado de `AGENTS.md`.
