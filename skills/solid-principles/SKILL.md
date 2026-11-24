---
name: solid-principles
description: "Trigger: SOLID, SRP, OCP, LSP, ISP, DIP, refactor slice, god file, architecture review. Apply SOLID principles adapted to plantilla-auren vertical slices."
license: Apache-2.0
metadata:
  author: plantilla-auren
  version: "1.1"
---

## Activation Contract

Load this skill whenever designing, refactoring, or reviewing any backend slice in `src/modules/<slice>/`, especially when splitting monolithic `mock-*.ts` stores, auditing SOLID violations, or enforcing `pnpm verify`.

## Hard Rules

- **SRP (Single Responsibility)**: Never mix seed data, filtering/sorting, DTO mapping, domain rules, and HTTP parsing in one file. Split into `domain/`, `application/` (one use case class per file with `ejecutar`), `infrastructure/` (`*-seed.ts`, `*-filters.ts`, `mock-*-repository.ts`), `composition.ts`, and `server.ts`.
- **OCP (Open/Closed)**: Extend behavior via new use cases, domain policies, or `EventBus` subscribers without modifying existing tested use cases or `server.ts` contracts. Solve OCP with composition and narrow ports, never with inheritance.
- **LSP (Liskov Substitution)**: `Mock*Repository`, `InMemory*Repository`, and `Prisma*Repository` must be 100% interchangeable. Return fresh restored entity clones on reads (`Entity.restaurar(...)`) and store clones on `guardar(...)`; never mutate caller references in place.
- **ISP (Interface Segregation)**: Expose minimal read-only query ports (`*Query`) and command ports in `index.ts` (1-line JSDoc per export). Split repositories per aggregate instead of one fat store interface.
- **DIP (Dependency Inversion)**: High-level `application/` depends only on `domain/` interfaces and `@/shared/application/*` ports (`Clock`, `IdGenerator`, `TokenHasher`, `PasswordHasher`, `EventBus`, `FileStorage`). `server.ts` depends only on `./composition`, never `./infrastructure`.
- **Layer & Naming Harness**: `domain/` imports no frameworks (`zod`, `prisma`, `crypto`, `../contracts`). Backend filenames MUST be English `kebab-case` (`create-user.ts`, `user-repository.ts`); every use case with `async ejecutar` has a sibling `.test.ts`; max 300 lines per file (`*-seed.ts` exempt up to 600).

## Decision Gates

| Symptom | SOLID Principle | Action |
|---|---|---|
| One `mock-*.ts` holds seeds, filters, validation, and state | SRP | Split into `domain/` entity, `application/` use case, `infrastructure/` repo + `*-seed.ts` + `*-filters.ts` |
| `server.ts` calls `infrastructure/` directly | DIP | Create `composition.ts` factory and inject ports into use cases |
| Cross-slice import reaches `domain/` or `infrastructure/` | ISP / DIP | Export narrow `*Query` / `*Commands` port in target slice `index.ts` |
| In-memory test repo behaves differently from Prisma repo | LSP | Return cloned entities and enforce identical `null` / conflict semantics |
| Adding a reaction couples two slices directly | OCP | Publish a `DomainEvent` via `EventBus` and subscribe in listener `composition.ts` |

## Audit Workflow

For a read-only review, walk the principles in this order and grade every finding (table in `references/solid-violation-patterns.md`): **Crítica** = rule in the wrong layer or domain importing a framework · **Alta** = mixed responsibilities or untestable use case · **Media** = fat port, duplicated adapter logic, divergent semantics · **Baja** = naming or ordering.

1. **SRP** — find files mixing seeds, filters, rules and I/O (usually `mock-*.ts`).
2. **DIP** — trace imports: does `application/` depend on interfaces? does `server.ts` import `./infrastructure`?
3. **LSP** — compare each adapter set (`mock-*` vs `in-memory-*` vs Prisma): same null/conflict semantics, clones on read and write.
4. **ISP** — count port methods; flag ports with more than 5-7 methods or methods nobody calls.
5. **OCP** — ask what breaks when a new `Estado` or a new cross-slice reaction arrives.

Report as `[file:line] Principle — Problema · Impacto · Arreglo`, criticals first. Detection patterns and report template: `references/solid-violation-patterns.md`.

## Execution Steps

1. Inspect `contracts.ts`, `server.ts`, `infrastructure/*`, and `presentation/api-client.ts` to lock existing HTTP contracts.
2. Model pure entities and repository/service interfaces in `domain/` (zero external or `../contracts` imports).
3. Implement one use case per file in `application/` with constructor DI, role checks (`Actor`), and sibling `*.test.ts` using in-memory doubles.
4. Implement `infrastructure/` (`*-seed.ts`, `*-filters.ts`, `mock-*-repository.ts`, `in-memory-*-repository.ts`) with English filenames and unique `globalThis.__auren*` keys; delete legacy `mock-*-store.ts`.
5. Wire adapters in `composition.ts`, export narrow ports in `index.ts`, keep `server.ts` thin (`requireRole`, Zod parse, `composition`, `json`).
6. Run `pnpm verify` (`tsc --noEmit && eslint . && node scripts/check-arch.mjs && vitest run`).

## Output Contract

Report:
- Files created, updated, and legacy files deleted.
- Confirmation of `pnpm verify` results (typecheck, ESLint, `check-arch`, Vitest).
- Remaining violations grouped by severity (Crítica, Alta, Media, Baja) when auditing.
- Any cross-slice port or schema impact.

## References

- `references/solid-checklist.md` — detailed TypeScript anti-patterns and checklist for `plantilla-auren`.
- `references/solid-violation-patterns.md` — detection patterns per principle, severity table, and audit report template.
- `AGENTS.md` — hard architectural rules and `pnpm verify` harness.
