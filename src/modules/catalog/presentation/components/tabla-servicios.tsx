"use client";

import { ChevronRight } from "lucide-react";
import { textoRefuerzo } from "../lib/formato-servicios";
import { formatRangoM2 } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { useCatalogo } from "./catalogo-provider";
import { EstadoServicioBadge } from "./celdas-servicio";
import { PaginacionServicios } from "./paginacion-servicios";

export { TablaServiciosSkeleton } from "./tabla-servicios-skeleton";

const COLUMNAS = ["Servicio", "Tarifa por m²", "Refuerzo", "Estado"] as const;

export function TablaServicios() {
  const {
    state: { itemsPagina, itemsFiltrados, paginaActual, selectedServicio },
    actions: { setPagina, abrirDetalle },
    meta: { porPagina },
  } = useCatalogo();

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Catálogo de servicios de fumigación</caption>
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                {COLUMNAS.map((col) => (
                  <th
                    key={col}
                    scope="col"
                    className="px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {itemsPagina.map((servicio) => {
                const seleccionado = servicio.id === selectedServicio?.id;
                const tarifaTexto = formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2);
                const tieneTarifa =
                  servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null;

                return (
                  <tr
                    key={servicio.id}
                    onClick={() => abrirDetalle(servicio.id)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
                    )}
                  >
                    <td className="max-w-[360px] py-3.5 pr-4 pl-5 align-middle">
                      <div className="flex min-w-0 flex-col items-start gap-0.5">
                        <button
                          type="button"
                          dir="auto"
                          onClick={(event) => {
                            event.stopPropagation();
                            abrirDetalle(servicio.id);
                          }}
                          aria-expanded={seleccionado}
                          aria-haspopup="dialog"
                          title={servicio.nombre}
                          className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {servicio.nombre}
                        </button>
                        <p dir="auto" className="w-full truncate text-xs text-muted-foreground">
                          {servicio.descripcion ?? "Sin descripción"}
                        </p>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                      <span
                        className={cn(
                          "tabular-nums",
                          tieneTarifa
                            ? "font-medium text-foreground"
                            : "text-xs text-muted-foreground",
                        )}
                      >
                        {tarifaTexto}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                      <span
                        className={cn(
                          "tabular-nums",
                          servicio.frecuenciaRefuerzoDias !== null
                            ? "text-foreground"
                            : "text-xs text-muted-foreground",
                        )}
                      >
                        {textoRefuerzo(servicio.frecuenciaRefuerzoDias)}
                      </span>
                    </td>

                    <td className="py-3.5 pr-5 pl-4 align-middle whitespace-nowrap">
                      <div className="flex items-center justify-between gap-3">
                        <EstadoServicioBadge activo={servicio.activo} />
                        <ChevronRight
                          className="size-4 shrink-0 text-muted-foreground/70"
                          aria-hidden="true"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <PaginacionServicios
          pagina={paginaActual}
          porPagina={porPagina}
          total={itemsFiltrados.length}
          onPaginaChange={setPagina}
        />
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {itemsPagina.map((servicio) => {
          const tieneTarifa = servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null;
          return (
            <button
              key={servicio.id}
              type="button"
              onClick={() => abrirDetalle(servicio.id)}
              aria-haspopup="dialog"
              className="flex w-full cursor-pointer flex-col gap-2.5 px-4 py-3.5 text-left transition-colors duration-150 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <div className="flex w-full items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <p dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
                    {servicio.nombre}
                  </p>
                  {servicio.descripcion ? (
                    <p
                      dir="auto"
                      className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground wrap-anywhere"
                    >
                      {servicio.descripcion}
                    </p>
                  ) : null}
                </div>
                <ChevronRight
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground/70"
                  aria-hidden="true"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span
                  className={cn(
                    "tabular-nums",
                    tieneTarifa ? "font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  {formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2)}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <EstadoServicioBadge activo={servicio.activo} />
                </div>
              </div>
            </button>
          );
        })}

        <PaginacionServicios
          pagina={paginaActual}
          porPagina={porPagina}
          total={itemsFiltrados.length}
          onPaginaChange={setPagina}
        />
      </Card>
    </>
  );
}
