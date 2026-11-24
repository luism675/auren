# Plantilla de fumigación

Sistema de gestión para empresas de fumigación y control de plagas: clientes, órdenes de servicio, agenda, técnicos en campo, cobro, certificados y un portal para retener clientes.

Se vende como **copia de software + capacitación + contrato mensual de mantenimiento**. Una instalación = una empresa (sin multi-tenancy; la suscripción SaaS queda para más adelante).

## Qué incluye este paquete

| Archivo | Para qué sirve |
|---|---|
| `prisma/schema.prisma` | Modelo de datos del núcleo: 13 tablas, validado |
| `AGENTS.md` | Reglas para el orquestador y los subagentes (léelo primero) |
| `docs/slices.md` | Catálogo de los 10 slices: tablas, casos de uso, endpoints, pantallas |
| `skills/backend-slice` | Cómo construir el backend de un slice (repository, casos de uso) |
| `skills/frontend-slice` | Cómo construir la interfaz de un slice |
| `skills/database-models` | Cómo cambiar el esquema y las migraciones sin pisarse |
| `src/shared/` y `src/modules/catalog/` | Kernel compartido y slice de referencia (dominio, caso de uso y test, con tipos y tests verificados) |

## Stack

| Capa | Elección |
|---|---|
| Lenguaje | TypeScript en modo estricto |
| Web | Next.js (App Router) + React |
| Estilos y UI | Tailwind CSS + shadcn/ui + lucide-react |
| Datos en el cliente | TanStack Query + react-hook-form + zod |
| Backend | Route Handlers de Next.js como controladores delgados; casos de uso en TypeScript puro |
| Base de datos | PostgreSQL (Supabase solo como Postgres) |
| ORM | Prisma 7 con `@prisma/adapter-pg` |
| Validación | zod en el borde (contratos compartidos con la UI) |
| Autenticación | Propia: JWT de acceso (`jose`) en cookie httpOnly + sesiones de refresco en BD + `@node-rs/argon2` |
| Archivos (evidencias) | Puerto `FileStorage` con adaptadores local y Supabase Storage |
| PDF (certificados) | `@react-pdf/renderer` |
| Pruebas | Vitest (casos de uso con repositorios en memoria) |
| Despliegue | Vercel Pro + Cloudflare (DNS y WAF), en cuentas del cliente |

> **Fija Prisma en la versión 7** (`prisma@7`). Al probar el esquema, `npm i prisma` instaló la 8.0 candidata (`rc`), que cambia comandos como `format` y `validate`.

## Arquitectura en una vista

```
src/
├── app/                       # Next.js: solo rutas delgadas que re-exportan desde los slices
│   ├── api/**/route.ts        #   export const GET = ... desde "@/modules/<slice>/server"
│   └── (panel)/**/page.tsx    #   export default ... desde "@/modules/<slice>/ui"
├── shared/                    # Kernel compartido (lo mantiene el orquestador)
│   ├── domain/                #   errores de dominio
│   ├── application/           #   Actor, IdGenerator, EventBus, FileStorage (puertos)
│   ├── infrastructure/        #   cliente de Prisma, adaptadores de FileStorage
│   └── presentation/          #   http.ts (handle/json), api-client.ts, componentes de UI base
└── modules/<slice>/           # Un slice = una carpeta = un subagente
    ├── contracts.ts           #   schemas zod y tipos. Sin código de servidor
    ├── domain/                #   entidades, reglas, puertos (interfaces de repositorio)
    ├── application/           #   casos de uso (uno por archivo) y sus tests
    ├── infrastructure/        #   repositorios Prisma, adaptadores externos
    ├── presentation/          #   componentes, páginas y cliente de la API
    ├── composition.ts         #   conecta puertos con adaptadores (uso interno)
    ├── index.ts               #   API pública hacia otros slices (tipos, puertos de consulta, eventos)
    ├── server.ts              #   handlers HTTP para src/app/api
    └── ui.ts                  #   componentes y páginas para src/app
```

### Reglas de dependencia (se hacen cumplir con ESLint)

1. `domain` no importa Prisma, Next, React ni zod. Solo usa `shared/domain` y tipos de `contracts` (con `import type`).
2. `application` depende de `domain` y de `contracts`, nunca de `infrastructure`.
3. `infrastructure` implementa los puertos del `domain`.
4. Un slice **solo** importa de otro por sus cuatro puntos de entrada: `index`, `contracts`, `server` o `ui`. Nunca por carpetas internas.
5. La UI habla con el backend **solo por HTTP** (`/api/...`). Así el backend se puede separar más adelante sin tocar la interfaz.
6. Los slices se comunican por **puertos de consulta** (leer) y **eventos** (reaccionar), no llamándose entre sí.

Agrega esto a `eslint.config.mjs` para que lo verifique el linter:

```js
{
  files: ["src/**/*.{ts,tsx}"],
  rules: {
    "no-restricted-imports": ["error", {
      patterns: [{
        group: [
          "@/modules/*/domain", "@/modules/*/domain/**",
          "@/modules/*/application", "@/modules/*/application/**",
          "@/modules/*/infrastructure", "@/modules/*/infrastructure/**",
          "@/modules/*/presentation", "@/modules/*/presentation/**",
          "@/modules/*/composition",
        ],
        message: "Entre slices solo se importa por index, contracts, server o ui.",
      }],
    }],
  },
},
{
  files: ["src/modules/*/domain/**/*.ts"],
  rules: {
    "no-restricted-imports": ["error", {
      paths: ["zod", "react", "next", "@prisma/client"],
      patterns: ["next/*", "@/shared/infrastructure/*", "@/shared/presentation/*"],
    }],
  },
},
```

## Los 10 slices

| Slice | Responsabilidad |
|---|---|
| `identity` | Usuarios, roles, inicio y cierre de sesión |
| `customers` | Clientes y sus sedes (direcciones) |
| `catalog` | Servicios que ofrece la empresa |
| `workorders` | Órdenes de servicio, estados, agenda, evidencias, vista del técnico |
| `billing` | Cobro por orden |
| `certificates` | Certificado de servicio en PDF y validación por código |
| `retention` | Valoraciones, referidos y clientes por vencer |
| `portal` | Acceso del cliente por enlace único |
| `dashboard` | Resumen del día y acumulado histórico (solo lectura) |
| `settings` | Datos de la empresa, logo y color |

Detalle completo en `docs/slices.md`.

## Cómo arrancar

```bash
# 1. Crear el proyecto Next.js dentro de esta carpeta (conserva los archivos existentes)
pnpm create next-app@latest . --ts --tailwind --eslint --app --src-dir --import-alias "@/*"

# 2. Dependencias
pnpm add @prisma/client @prisma/adapter-pg pg zod jose @node-rs/argon2 \
  @tanstack/react-query react-hook-form @hookform/resolvers lucide-react \
  @react-pdf/renderer
pnpm add -D prisma@7 dotenv vitest tsx @types/pg
pnpm dlx shadcn@latest init

# 3. Variables de entorno
cp .env.example .env        # completa DATABASE_URL y JWT_SECRET

# 4. Base de datos
pnpm prisma generate
pnpm prisma migrate dev --name init

# 5. Pruebas
pnpm vitest run
```

Cliente de Prisma (`src/shared/infrastructure/prisma/client.ts`), con el adaptador de Postgres:

```ts
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

Verifica la ruta de importación y las opciones contra la documentación de Prisma 7 al instalar.

**Con Supabase:** usa el pooler (modo transacción) en `DATABASE_URL` para la aplicación, y la conexión directa solo al correr migraciones.

## Decisiones de diseño

- **Sin `tenantId`.** Una instalación es una empresa. Si algún día se ofrece como SaaS, se agrega entonces; no se paga la complejidad ahora.
- **El técnico es un `Usuario` con rol `TECNICO`.** No hay tabla aparte.
- **Los módulos de rubro no entran al núcleo.** Nómina, inventario, GPS, contratos y facturación electrónica son módulos futuros, y cada uno se construye como un slice nuevo.
- **La facturación electrónica no se implementa.** Cada empresa ya tiene su proveedor; aquí solo se guarda el número de factura.
- **Eventos en proceso.** `OrdenFinalizada` es el único evento del núcleo: lo escuchan `billing` (crea el cobro) y `certificates` (emite el certificado).

## Antes de entregar a un cliente

- Quitar carpetas de respaldo, logs y cualquier dato de otros clientes.
- Confirmar que nada del código pertenece a un empleador anterior.
- Entregar un repositorio privado nuevo, sin el historial de otros clientes, y un `docker-compose` o instrucciones de despliegue.
- Contrato: licencia de uso (no propiedad del código), alcance del mantenimiento y consentimiento de datos (Ley 1581).
