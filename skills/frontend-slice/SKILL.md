---
name: frontend-slice
description: Cómo construir la interfaz de un slice de la plantilla de fumigación con Next.js, Tailwind, shadcn/ui, TanStack Query y react-hook-form. Úsalo siempre que vayas a crear o modificar páginas, formularios, tablas, componentes, la vista móvil del técnico o el portal del cliente dentro de src/modules/<slice>/presentation, aunque sea un cambio pequeño de pantalla o de textos.
---

# Interfaz de un slice

La interfaz vive en `src/modules/<slice>/presentation/` y se expone con `ui.ts`. Las rutas de `src/app/` solo re-exportan.

```
src/modules/<slice>/
├── contracts.ts              schemas zod compartidos con el backend
├── ui.ts                     export de páginas y componentes para src/app
└── presentation/
    ├── api-client.ts         funciones que llaman a /api/<slice>
    ├── hooks/                useServicios(), useCrearServicio()...
    ├── components/           tablas, formularios, tarjetas del slice
    └── pages/                una página por pantalla (ServiciosPage...)
```

```tsx
// src/app/(panel)/servicios/page.tsx
export { ServiciosPage as default } from "@/modules/catalog/ui";
```

## Reglas

1. **Solo HTTP.** La UI llama a `/api/...` con `apiFetch` (de `shared/presentation/api-client.ts`). No importa casos de uso, repositorios ni Prisma.
2. **Contratos compartidos.** Los formularios usan los schemas de `../contracts` con `zodResolver`, así la validación es la misma en cliente y servidor.
3. **Los componentes de página son `"use client"`.** El servidor entrega la ruta; los datos llegan con TanStack Query.
4. **Un slice no importa componentes internos de otro.** Si necesitas algo de otro slice (por ejemplo, un selector de clientes dentro de una orden), el otro slice lo exporta en su `ui.ts`. Exporta poco: pickers y tarjetas reutilizables, no pantallas enteras.
5. **Ubicación de componentes (sin sobre-compartir):**
   - Solo lo usa un slice → `modules/<slice>/presentation/components/` (`TablaOrdenes`, `FormularioSede`).
   - Genérico, sin conocimiento del negocio y usado por >= 2 slices → `shared/presentation/ui/` (primitivos shadcn, `EstadoVacio`, `Skeleton`).
   - Lo necesita otro slice → se exporta desde `ui.ts` del slice dueño (`SelectorCliente` desde `customers/ui.ts`, `BadgeEstadoOrden` desde `workorders/ui.ts`).
   - Estructura de la app → `shared/presentation/layout/` (barra lateral, cabecera, shell del panel).
   - **Regla de oro:** `BadgeEstadoOrden` sabe de órdenes, así que vive en `workorders`, **no** en `shared`. Prefiere duplicar un poco a crear un componente "genérico" sobrecargado de props.
6. **Layouts:** `src/app/(panel)/layout.tsx` usa el shell de `shared/presentation/layout/`. La barra lateral se arma desde una lista declarativa de rutas por rol definida en el propio shell, para que agregar un slice nuevo no obligue a tocar varios archivos.

## Datos con TanStack Query

Claves consistentes: `[slice, "list", filtros]`, `[slice, "detail", id]`.

```tsx
export function useServicios(soloActivos = true) {
  return useQuery({
    queryKey: ["servicios", "list", { soloActivos }],
    queryFn: () => apiFetch<ServicioDto[]>(`/api/servicios?activos=${soloActivos}`),
  });
}

export function useCrearServicio() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CrearServicioInput) => apiFetch<ServicioDto>("/api/servicios", { method: "POST", body: input }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["servicios"] }),
  });
}
```

Los errores de la API llegan como `ApiError` con `code`, `message` y `details`. Los de validación (`details` con `path` y `message`) se pintan en el campo correspondiente con `setError`; el resto, en un aviso (toast).

## Estados obligatorios en cada pantalla

| Estado | Qué mostrar |
|---|---|
| Cargando | Esqueletos con la forma del contenido, no un spinner a pantalla completa |
| Vacío | Un mensaje corto y la acción principal ("Aún no hay clientes. Crear el primero") |
| Error | Mensaje en lenguaje claro y un botón "Reintentar" |
| Guardando | Botón deshabilitado con texto de progreso; nunca doble envío |
| Sin permiso | Redirigir o mostrar "No tienes acceso a esta sección" |

## Formularios

- `react-hook-form` + `zodResolver(schema)`; el error aparece bajo el campo, en español, tras salir de él (`mode: "onTouched"`).
- Etiqueta visible en cada campo; el `placeholder` no sustituye a la etiqueta.
- Teléfono: acepta espacios y guiones, guarda solo dígitos. Muestra un enlace de WhatsApp (`https://wa.me/57<número>`) donde tenga sentido.
- Dinero: entrada numérica en pesos, mostrada con separador de miles.
- Confirmación antes de acciones destructivas (cancelar orden, desactivar usuario), con el nombre del elemento en el mensaje.

## Formatos (Colombia)

```ts
const cop = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Bogota" });
```

Estos formateadores se definen una vez en `shared/presentation/format.ts`. Las fechas llegan en UTC desde la API y se muestran en `America/Bogota`.

## Tres tipos de pantalla

### Panel (admin y asesor, escritorio y tablet)
- Barra lateral con las secciones que el rol puede ver; el resto no se muestra.
- Listados: tabla con búsqueda, filtros visibles y paginación; la fila entera abre el detalle.
- Detalle: datos arriba, acciones principales en un solo lugar, historial abajo.

### Técnico (`/tecnico`, móvil primero)
- Una columna, botones grandes (mínimo 44 px de alto), sin tablas.
- Lista de "Hoy" ordenada por hora; cada tarjeta muestra cliente, dirección (con enlace a Maps), servicio y un botón principal ("Iniciar", luego "Finalizar").
- Fotos: `<input type="file" accept="image/*" capture="environment">`; reducir a un máximo de 1600 px y comprimir antes de subir, y mostrar progreso.
- Resistir malas conexiones: reintento visible si falla una subida; no perder lo escrito en la observación final.

### Portal del cliente (`/portal/[token]`, móvil primero)
- Tono de "usted", frases cortas, sin jerga técnica.
- Marca de la empresa: logo y `colorPrimario` de `ConfiguracionEmpresa`.
- Cuatro bloques claros: próxima visita, historial con certificados, valorar el último servicio, recomendar a alguien.
- Una acción principal por pantalla. Sin menús laterales.
- No muestra datos de otros clientes ni de la empresa que no le sirvan.

## Diseño

- Sobrio y profesional: mucho espacio, una sola tipografía del sistema, un color de acento (`--primary`, tomado de `colorPrimario`). Evita adornos y degradados llamativos.
- Estados con color **y** texto o ícono (por ejemplo, el estado de una orden), nunca solo color.
- Contraste suficiente (AA), foco visible, navegación por teclado en el panel.
- Los estados de la orden usan siempre la misma etiqueta y color en todas las pantallas (definidos en un solo archivo).

| Estado | Etiqueta |
|---|---|
| NUEVO | Nuevo |
| PROGRAMADO | Programado |
| EN_PROCESO | En proceso |
| FINALIZADO | Finalizado |
| CANCELADO | Cancelado |
| REPROGRAMADO | Reprogramado |

## Tono de los textos

- Verbos de acción en botones: "Crear cliente", "Guardar cambios", "Finalizar servicio".
- Errores que dicen qué hacer: "No pudimos guardar. Revisa tu conexión e intenta de nuevo", no "Error 500".
- Nada de mayúsculas sostenidas ni signos de exclamación en el panel.

## Antes de terminar

- Probar en un ancho de 375 px y en uno de escritorio.
- Recorrer la pantalla solo con el teclado.
- Revisar los cinco estados de la tabla de arriba.
- `pnpm tsc --noEmit && pnpm lint` en verde.
