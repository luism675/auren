# DESIGN.md — Sistema Visual

Sistema de diseño para la plantilla de gestión de empresas de fumigación y control de plagas (Colombia). Define los tokens, la tipografía, las superficies y las reglas de interacción para las tres vistas del producto: **Panel (admin/asesor)**, **Técnico en campo (`/tecnico`)** y **Portal del cliente (`/portal/[token]`)**.

---

## 1. Dirección estética

**Sobriedad botánica y precisión operativa.**
La interfaz comunica higiene, orden técnico y confianza sin caer en el cliché de "verde hospital" ni en dashboards recargados.

- **Referencia de atmósfera**: canvas gris verdoso muy suave (`#F5F6F5`) sobre el cual flotan el sidebar y las tarjetas blancas (`#FFFFFF`) con radios generosos (`16px`) y elevación casi imperceptible.
- **Referencia de ergonomía**: cabecera despejada con título, búsqueda y botón rápido `+` (popover de creación en un clic), filtros inline sin cajas pesadas y mucho espacio en blanco.
- **Restricción deliberada**: un solo punto focal por pantalla. Sin degradados decorativos, sin etiquetas EN MAYÚSCULAS sostenidas, sin sombras pesadas ni animaciones gratuitas en cada tarjeta.

---

## 2. Paleta de colores

Todos los colores se consumen vía tokens semánticos en `src/app/globals.css`. El color primario por defecto es verde bosque profundo y puede sobreescribirse dinámicamente en el portal y el panel con `ConfiguracionEmpresa.colorPrimario`.

### Superficies y tinta

| Token | Valor Hex | Uso |
|---|---|---|
| `--background` | `#F5F6F5` | Canvas principal de la aplicación |
| `--card` / `--popover` | `#FFFFFF` | Sidebar flotante, tarjetas, tablas, modales y popovers |
| `--surface-subtle` | `#ECEFED` | Elemento activo en sidebar, pills de filtro, cabeceras suaves |
| `--border` | `#E4E8E5` | Divisores hairline y bordes de tarjetas |
| `--input` | `#D7DDD9` | Bordes de campos de formulario |
| `--foreground` | `#111A16` | Tinta principal (títulos, datos, valores) |
| `--muted-foreground` | `#5C6962` | Etiquetas secundarias, fechas, metadatos |

### Marca y acentos

| Token | Valor Hex | Contraste | Uso |
|---|---|---|---|
| `--primary` | `#0F3D2E` | `#FFFFFF` (`--primary-foreground`) | Acciones principales, marca por defecto, trazos de gráficos |
| `--highlight` | `#C4EC6B` | `#0F2A1E` (`--highlight-foreground`) | Acento fresco puntual (CTA destacado o pill de acción rápida; usar con moderación) |
| `--ring` | `#0F3D2E` | — | Anillo de foco visible para teclado (`focus-visible`) |

### Semántica y estados

| Token | Valor Hex | Fondo suave (`-soft`) | Uso |
|---|---|---|---|
| `--success` | `#15803D` | `#E8F7EE` | Confirmaciones, cobros pagados, estado `FINALIZADO` |
| `--info` | `#1D4ED8` | `#EAF2FF` | Información operativa, estado `PROGRAMADO` |
| `--warning` | `#B45309` | `#FEF3C7` | Atención, servicios en curso (`EN_PROCESO`), vencimientos próximos |
| `--destructive` | `#B91C1C` | `#FEE2E2` | Errores, acciones destructivas, estado `CANCELADO` |
| `--reprogrammed` | `#6D28D9` | `#F3E8FF` | Estado `REPROGRAMADO` |

---

### Modo oscuro

- Solo en el panel y el acceso; el portal del cliente siempre es claro. `TemaProvider` pone `data-tema` y `globals.css` cambia los tokens: los componentes no usan `dark:` ni colores fijos.
- La marca se aclara en `theme-color.ts` hasta cumplir AA sobre superficies oscuras (`--primary`). Las superficies grandes de marca (logo, jornada de hoy, lateral del acceso) usan `--marca`, que no cambia con el tema.
- `--segmento` es la opción activa de un control segmentado; `--scrim`, el velo detrás de paneles y diálogos.
- El cambio es un wipe circular desde el interruptor (550 ms): el oscuro se extiende al activarlo y se recoge al quitarlo. Con `prefers-reduced-motion` el cambio es inmediato.

## 3. Estados de `OrdenServicio`

Se definen una única vez en `src/modules/workorders/` (exportados por `workorders/ui.ts` si otro slice los necesita, nunca en `shared/` porque conocen el negocio) y se muestran siempre con **color + texto** (nunca solo color).

| Estado | Etiqueta | Token de color |
|---|---|---|
| `NUEVO` | Nuevo | Neutro (`--surface-subtle` / `--foreground`) |
| `PROGRAMADO` | Programado | `--info` |
| `EN_PROCESO` | En proceso | `--warning` |
| `FINALIZADO` | Finalizado | `--success` |
| `CANCELADO` | Cancelado | `--destructive` |
| `REPROGRAMADO` | Reprogramado | `--reprogrammed` |

---

## 4. Tipografía

Dos familias cargadas con `next/font/google` en `src/app/layout.tsx`:

- **Interfaz (`--font-sans`)**: **Plus Jakarta Sans** (`400`, `500`, `600`, `700`). Geométrica y cálida, alta legibilidad en tablas densas y pantallas móviles bajo luz solar.
- **Datos técnicos (`--font-mono`)**: **JetBrains Mono** (`400`, `500`). Reservada exclusivamente para números visibles de orden (`#1042`), códigos de certificado (`CERT-7K2M`) y referencias de pago.

### Escala y reglas

- **Título de página**: `24px–28px`, `font-semibold`, `tracking-[-0.02em]`.
- **Título de tarjeta / sección**: `16px–18px`, `font-semibold`, `tracking-[-0.01em]`.
- **KPI numérico**: `28px–32px`, `font-semibold`, `tabular-nums`, `tracking-[-0.02em]`.
- **Cuerpo / tabla**: `14px`, `leading-5` (`20px`).
- **Metadato / ayuda**: `12px–13px`, `text-muted-foreground`.
- **Números y dinero (COP)**: usar siempre `tabular-nums` para alineación vertical en tablas y KPIs.
- **Longitud de línea**: máximo ~75 caracteres en textos descriptivos y observaciones.
- **Prohibido**: `uppercase` sostenido en etiquetas o encabezados de sección.

---

## 5. Superficies, radios y elevación

- **Sidebar flotante y tarjetas principales**: `rounded-2xl` (`16px`), `bg-card`, `border border-border`, sombra `--shadow-card`.
- **Controles internos (inputs, botones, pills, ítems de nav)**: `rounded-xl` (`12px`) o `rounded-full` para botones circulares de acción rápida (`+`).
- **Diálogos y popovers**: `rounded-2xl` (`16px`), sombra `--shadow-popover`.
- **Separación en el panel**: padding externo `16px–24px`, gap entre cards `16px–20px`, padding interno de cards `20px–24px`.

---

## 6. Anatomía de las tres vistas

### Panel (admin y asesor — escritorio y tablet)

```
+----------------+---------------------------------------------------+
| [Logo]         |  Título de sección             [🔍] [🔔] [ + ]   |
|                |  Filtros inline (fecha, estado, búsqueda)         |
|  Inicio        |  -----------------------------------------------  |
|  Agenda        |  +---------------------+ +---------------------+  |
|  Órdenes       |  | Card KPI + desglose | | Card KPI + desglose |  |
|  Clientes      |  +---------------------+ +---------------------+  |
|  Servicios     |  +---------------------------------------------+  |
|  Cobros        |  | Tabla limpia (fila clickeable -> detalle)   |  |
|  Retención     |  +---------------------------------------------+  |
|  Configuración |                                                   |
|                |                                                   |
| [Usuario / Rol]|                                                   |
+----------------+---------------------------------------------------+
```

- Sidebar flotante de `240px` en escritorio, colapsable a drawer en móvil/tablet.
- Solo muestra secciones permitidas por el rol (`ADMIN` / `ASESOR`).
- El botón `+` abre un popover con accesos directos ("Nueva orden", "Nuevo cliente").

### Técnico (`/tecnico` — móvil primero)

- Una sola columna (`max-w-lg mx-auto`), sin sidebar ni tablas.
- Botones táctiles de mínimo `48px` de altura (cumple >= 44px con margen para uso con una mano en campo).
- Tarjetas de "Hoy" ordenadas por hora: cliente, dirección con enlace directo a Google Maps, servicio y una sola acción primaria visible (`Iniciar servicio` -> `Finalizar servicio`).
- Flujo de evidencias fotográficas tolerante a mala señal: compresión en cliente, progreso visible y reintento sin perder la observación escrita.

### Portal del cliente (`/portal/[token]` — móvil primero)

- Sin menú lateral. Encabezado con el logo de la empresa y acento `--primary` tomado de `ConfiguracionEmpresa.colorPrimario`.
- Trato de **usted**, frases cortas, cero jerga interna.
- Cuatro bloques claros: próxima visita, historial con descarga de certificados, valorar el último servicio y recomendar a un conocido.

---

## 7. Movimiento y micro-interacciones

Siguiendo principios de ingeniería de diseño táctil (`emil-design-eng` y `animate`):

- **Solo animar propiedades compuestas** (`transform`, `opacity`, `clip-path`). Nunca animar `width`, `height`, `top` ni `left`.
- **Curva estándar**: `cubic-bezier(0.22, 1, 0.36, 1)` para entradas/salidas rápidas (`150ms–220ms`).
- **Feedback táctil en botones**: `active:scale-[0.98]` en acciones primarias y botones móviles del técnico.
- **Popovers y modales**: escalado sutil desde su origen (`0.96 -> 1`) + opacidad (`160ms`).
- **Respetar siempre** `@media (prefers-reduced-motion: reduce)`.
- **Sin ruido**: no animar filas de tablas ni aplicar `translateY` en hover a tarjetas estáticas.

---

## 8. Estados obligatorios y accesibilidad

Toda pantalla debe contemplar explícitamente:

1. **Cargando**: esqueletos con la silueta del contenido real (nunca spinner a pantalla completa).
2. **Vacío**: mensaje breve + botón de la acción principal ("Aún no hay servicios. Crear el primero").
3. **Error**: causa clara + botón "Reintentar" (sin códigos técnicos ni trazas).
4. **Guardando**: botón deshabilitado con estado de progreso; prevenir doble envío.
5. **Sin permiso**: mensaje claro sin exponer datos.

Estándar mínimo de accesibilidad: contraste WCAG AA (>= 4.5:1 en texto normal), `focus-visible` claro en todos los elementos interactivos, etiquetas `<label>` visibles en formularios y navegación completa por teclado en el panel.

---

## 9. Copy y formatos (Colombia)

- **Panel y técnico**: trato de **tú** ("Crea una orden", "Revisa tu conexión").
- **Portal del cliente**: trato de **usted** ("Descargue su certificado", "Cuéntenos cómo le fue").
- **Botones**: verbos concretos en oración normal ("Crear cliente", "Guardar cambios", "Finalizar servicio"), nunca "Enviar" ni signos de exclamación.
- **Moneda**: pesos colombianos sin centavos (`$ 180.000`, `Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 })`).
- **Fechas**: almacenadas en UTC y mostradas en `America/Bogota`.
