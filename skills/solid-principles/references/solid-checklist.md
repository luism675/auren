# SOLID Checklist for `plantilla-auren`

Checklist mecánico de lo que el harness (`pnpm verify`) no puede ver pero sí se puede
revisar leyendo. Para los patrones de detección por principio, la escala de severidad y
el formato del reporte de auditoría: `solid-violation-patterns.md`.

## 0. Orden de revisión
SRP → DIP → LSP → ISP → OCP. Primero dónde vive cada regla, después hacia dónde apuntan
las dependencias, después si los adaptadores son intercambiables, después si los puertos
son estrechos y al final qué tan fácil sería agregar la próxima funcionalidad.

## 1. Domain Purity (`domain/*.ts`)
- No `zod`, `react`, `next`, `@prisma/client`, `crypto`, `node:*`, `@/shared/application/*`, `@/shared/infrastructure/*`, or `../contracts`.
- Define domain types/DTOs locally in `domain/` (or return plain objects structurally compatible with `contracts.ts`).
- Entities validate invariants in `static crear(...)` and reconstruct without re-validating in `static restaurar(...)`.
- Never expose `passwordHash` or `tokenHash` in DTOs.

## 2. Application (`application/*.ts`)
- One class per file (`CreateUser` in `create-user.ts`) with `async ejecutar(...)`.
- Inject all dependencies via `constructor(...)`: repositories, `Clock`, `IdGenerator`, `PasswordHasher`, `TokenHasher`, `EventBus`, `FileStorage`, and cross-slice `*Query` / `*Commands`.
- Validate `actor.rol` and resource ownership inside the use case (never rely only on UI or handler checks).
- Every file with `async ejecutar(` MUST have a sibling `*.test.ts` testing happy path, domain errors, and RBAC.

## 3. Infrastructure (`infrastructure/*.ts`)
- Never throw `ValidationError`, `NotFoundError`, `ConflictError`, `ForbiddenError`, or `UnauthorizedError`. Return entities or `null`.
- Isolate seed arrays into `*-seed.ts` and pure filter/summary logic into `*-filters.ts`.
- Use unique `globalThis.__auren*` keys in mock repositories and clone entities on read/write.

## 4. Boundaries & Naming (`scripts/check-arch.mjs`)
- English `kebab-case` for all backend files (`domain/`, `application/`, `infrastructure/`, `composition.ts`, `index.ts`, `server.ts`, `contracts.ts`).
- Spanish `kebab-case` for `presentation/` and `ui.ts`.
- Max 300 lines per file (600 for `*-seed.ts`).
