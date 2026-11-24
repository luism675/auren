# Patrones de violación SOLID en `plantilla-auren`

Adaptado del concepto de "SOLID Principles Guide" (mcpmarket.com, autor shabaraba) y
reducido a lo que aplica en este repo: **TypeScript, Clean Architecture por capas, sin
herencia de clases**. Cada patrón trae severidad, dónde se busca y el arreglo.

## Severidad

| Severidad | Significado | Acción |
|---|---|---|
| **Crítica** | La regla de negocio está en la capa equivocada (adaptador o handler) o el dominio depende de un framework. | Corregir antes que cualquier otra cosa del slice. |
| **Alta** | Dos o más responsabilidades en el mismo archivo; el caso de uso no se puede testear sin montar todo el slice. | Corregir en esta pasada. |
| **Media** | Puerto demasiado ancho, lógica duplicada entre adaptadores, semántica que difiere entre implementaciones. | Corregir la próxima vez que se toque el slice. |
| **Baja** | Desviación menor: nombre, orden, duplicación cosmética. | Anotar y seguir. |

El harness (`pnpm verify`) solo marca lo mecánico: capas faltantes, imports prohibidos,
`throw` de dominio en adaptadores, tests faltantes, nombres y tamaño. Todo lo demás
—interfaces demasiado anchas, semántica divergente entre adaptadores, acoplamiento a
concreto— se detecta **leyendo**, y eso es lo que este archivo ayuda a hacer.

---

## SRP — Una sola razón para cambiar

| Patrón | Dónde se busca | Arreglo |
|---|---|---|
| Un `mock-*.ts` con seed + filtros + validación + estado + mapeo a DTO | `infrastructure/` | Partir en `domain/` (entidad + puertos), `application/` (casos de uso), `infrastructure/` (`*-seed.ts`, `*-filters.ts`, `*-repository.ts`). |
| `throw new ValidationError/NotFoundError/ConflictError` dentro del adaptador | `infrastructure/` | **Crítica.** El adaptador devuelve la entidad o `null`; el caso de uso decide y lanza. |
| Handler que decide reglas ("si está vencido no se puede cobrar") en vez de solo validar el shape | `server.ts` | **Crítica.** El handler hace zod + `requireRole` + `composition` + `json`. La regla vive en el caso de uso. |
| Una clase que hace I/O + reglas + mapeo + presentación | cualquier capa | Un caso de uso por archivo, dependencias por constructor. |
| Archivo > 300 líneas (600 para `*-seed.ts`) | cualquier capa | Partir por responsabilidad, no por cantidad de líneas. |
| Seed de datos pegado al código que lo consume | `infrastructure/` | `*-seed.ts` aparte. El seed es dato; la lógica es regla. |

## OCP — Abierto para extender, cerrado para modificar

| Patrón | Dónde se busca | Arreglo |
|---|---|---|
| `switch (orden.estado)` o cadena de `if` por `estado`/`tipo` que crece con cada valor nuevo | `domain/`, `application/` | Regla en la entidad o en un policy; tabla de transiciones en un solo lugar. |
| Agregar un tipo obliga a editar un caso de uso ya testeado | `application/` | Nuevo caso de uso + composición; el existente no se toca. |
| Agregar una reacción entre slices obliga a editar el slice que publica | `index.ts` | Publicar `DomainEvent` por `EventBus`; el que reacciona se suscribe en su `composition.ts`. |
| `if (repo instanceof PrismaRepo)` para cambiar comportamiento | `application/` | El caso de uso depende del puerto, nunca del concreto. |
| Resolver OCP con `extends` / herencia de clases | cualquiera | En este repo: **composición + puertos estrechos**, no herencia. |

## LSP — Sustitutibilidad

| Patrón | Dónde se busca | Arreglo |
|---|---|---|
| `Mock*Repository` y `Prisma*Repository` devuelven `null` en casos distintos | `infrastructure/` | Misma semántica de `null`, conflicto y duplicado en ambos. |
| El `in-memory-*` del test se comporta distinto del mock de producción | `infrastructure/` | Un solo juego de reglas; el test debe fallar si el mock falla. |
| El repositorio guarda la referencia que le pasaron y el llamador la muta después | `infrastructure/` | Guardar y devolver clones (`Entity.restaurar(...)`), nunca la referencia viva. |
| Método del puerto sin implementar (`throw new Error("no aplica")`) o vacío | `domain/` | Split del puerto (ISP) o implementación real. Un puerto no se implementa a medias. |
| Comportamiento que depende del nombre de la clase o de un `instanceof` | cualquiera | Polimorfismo por puerto, no por tipo concreto. |

## ISP — Segmentación de interfaces

| Patrón | Dónde se busca | Arreglo |
|---|---|---|
| Puerto con más de 5-7 métodos | `domain/`, `index.ts` | Partir en `*Query` (solo lectura) y puerto de comandos. |
| El consumidor depende de métodos que nunca usa | `index.ts` | Puerto por consumidor, no un `Store` gigante. |
| `index.ts` exporta entidades, repositorios o stores | `index.ts` | Solo tipos de DTO, puertos de consulta, fábricas (`makeXQuery`) y eventos. |
| Un repositorio mezcla agregados distintos (`Orden`, `Cliente`, `Pago`) | `domain/` | Un puerto por agregado. |
| `contracts.ts` incluye el tipo interno de la entidad | `contracts.ts` | El contrato expone DTOs; la entidad define su propia forma local. |

## DIP — Inversión de dependencias

| Patrón | Dónde se busca | Arreglo |
|---|---|---|
| `new MiRepositorio()` dentro de un caso de uso | `application/` | Inyectar por constructor; el `composition.ts` arma el grafo. |
| `server.ts` importa `./infrastructure/...` | `server.ts` | **Crítica.** Solo `./composition`. |
| `domain/` importa `../contracts`, `node:*`, `zod`, `next`, `@prisma/client` | `domain/` | **Crítica.** El dominio define sus propias formas y no conoce frameworks. |
| `new Date()` dentro de una regla temporal | `domain/`, `application/` | Inyectar `Clock`. |
| `crypto.randomUUID()` o `crypto.randomBytes()` dentro de una regla | `domain/`, `application/` | Inyectar `IdGenerator` / `TokenHasher` / `PasswordHasher`. |
| Un caso de uso llama a otro slice por ruta interna | `application/` | Puerto de consulta del slice destino o evento. |
| La UI importa casos de uso | `presentation/` | Solo HTTP por `/api/...`. |

---

## Formato del reporte de auditoría

```
## Análisis SOLID — <slice>

### Críticas
#### src/modules/<slice>/infrastructure/<file>.ts:42 — SRP
- Problema: el adaptador lanza `ConflictError` al guardar.
- Impacto: la regla de duplicados no se puede testear sin montar la infraestructura.
- Arreglo: el adaptador devuelve `null`/boolean; `CreateX` decide y lanza.

### Altas
...

### Medias
...

### Bajas
- `src/modules/<slice>/domain/<file>.ts` — LSP: el `in-memory` no clona al leer.
```

Orden de lectura recomendado: **SRP → DIP → LSP → ISP → OCP**. Primero dónde vive cada
regla, después hacia dónde apuntan las dependencias, después si los adaptadores son
intercambiables, después si los puertos son estrechos y al final qué tan fácil sería
agregar la próxima funcionalidad.
