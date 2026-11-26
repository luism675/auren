"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { ServicioDto } from "../../contracts";
import { formatRangoM2 } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import {
  BotonesAccionServicioMovil,
  CertificadoBadge,
  EstadoServicioBadge,
  textoRefuerzo,
} from "./celdas-servicio";
import { PanelDetalleServicio } from "./panel-detalle-servicio";

export { TablaServiciosSkeleton } from "./tabla-servicios-skeleton";

export interface TablaServiciosProps {
  items: ServicioDto[];
  hayModalAbierto?: boolean;
  onToggleActivo: (s: ServicioDto) => void;
}

const COLUMNAS_COMPLETAS = [
  "Servicio",
  "Tarifa por m²",
  "Refuerzo",
  "Certificado",
  "Estado",
] as const;

function TableHeaderServicios({ compacto }: { compacto: boolean }) {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {compacto ? (
          <>
            <th scope="col" className="w-full py-3 pr-2 pl-4 text-xs font-medium text-muted-foreground">
              Servicio
            </th>
            <th
              scope="col"
              className="py-3 pr-4 pl-2 text-right text-xs font-medium whitespace-nowrap text-muted-foreground"
            >
              Estado
            </th>
          </>
        ) : (
          COLUMNAS_COMPLETAS.map((col) => (
            <th
              key={col}
              scope="col"
              className="px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5"
            >
              {col}
            </th>
          ))
        )}
      </tr>
    </thead>
  );
}

export function TablaServicios({
  items,
  hayModalAbierto = false,
  onToggleActivo,
}: TablaServiciosProps) {
  const [seleccion, setSeleccion] = useState<{ id: string; iniciarEnEdicion: boolean } | null>(
    null,
  );
  const [panelEditando, setPanelEditando] = useState(false);

  const selectedServicio = useMemo(
    () => (seleccion ? items.find((s) => s.id === seleccion.id) ?? null : null),
    [items, seleccion],
  );
  const compacto = selectedServicio !== null;

  function toggleServicio(id: string) {
    setPanelEditando(false);
    setSeleccion((prev) => (prev?.id === id ? null : { id, iniciarEnEdicion: false }));
  }

  function abrirEdicionMovil(id: string) {
    setPanelEditando(true);
    setSeleccion({ id, iniciarEnEdicion: true });
  }

  function cerrarPanel() {
    setPanelEditando(false);
    setSeleccion(null);
  }

  useEffect(() => {
    if (!selectedServicio || hayModalAbierto || panelEditando) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") cerrarPanel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedServicio, hayModalAbierto, panelEditando]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:flex-row">
      <Card
        className={cn(
          "hidden flex-col overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:flex md:h-full md:min-h-0",
          compacto ? "md:w-[34%] md:shrink-0 lg:w-[32%]" : "w-full flex-1",
        )}
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Catálogo de servicios de fumigación</caption>
            <TableHeaderServicios compacto={compacto} />
            <tbody className="divide-y divide-border">
              {items.map((servicio) => {
                const seleccionado = servicio.id === selectedServicio?.id;
                const tarifaTexto = formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2);
                const tieneTarifa = servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null;
                return (
                  <tr
                    key={servicio.id}
                    onClick={() => toggleServicio(servicio.id)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
                    )}
                  >
                    {compacto ? (
                      <>
                        <td className="w-full max-w-0 py-3 pr-2 pl-4 align-middle">
                          <div className="flex min-w-0 flex-col items-start gap-0.5">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleServicio(servicio.id);
                              }}
                              aria-expanded={seleccionado}
                              aria-label={`${seleccionado ? "Cerrar" : "Ver"} detalle de ${servicio.nombre}`}
                              className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {servicio.nombre}
                            </button>
                            <span className="w-full truncate text-xs text-muted-foreground tabular-nums">
                              {tarifaTexto}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 pl-2 align-middle whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <EstadoServicioBadge activo={servicio.activo} />
                            <ChevronRight
                              className={cn(
                                "size-4 shrink-0 text-muted-foreground transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                                seleccionado && "translate-x-0.5 text-primary",
                              )}
                              aria-hidden="true"
                            />
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="max-w-[360px] py-3.5 pr-4 pl-5 align-middle">
                          <div className="flex min-w-0 flex-col items-start gap-0.5">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                toggleServicio(servicio.id);
                              }}
                              aria-expanded={seleccionado}
                              aria-label={`${seleccionado ? "Cerrar" : "Ver"} detalle de ${servicio.nombre}`}
                              className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {servicio.nombre}
                            </button>
                            <p className="w-full truncate text-xs text-muted-foreground">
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
                        <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                          <CertificadoBadge requiere={servicio.requiereCertificado} />
                        </td>
                        <td className="py-3.5 pr-5 pl-4 align-middle whitespace-nowrap">
                          <EstadoServicioBadge activo={servicio.activo} />
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {!selectedServicio ? (
        <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
          {items.map((servicio) => {
            const tieneTarifa = servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null;
            return (
              <Card key={servicio.id} className="p-4">
                <div
                  onClick={() => toggleServicio(servicio.id)}
                  className="flex cursor-pointer items-start justify-between gap-2"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base leading-snug font-semibold break-words text-foreground">
                      {servicio.nombre}
                    </h3>
                    {servicio.descripcion ? (
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {servicio.descripcion}
                      </p>
                    ) : null}
                  </div>
                  <div className="shrink-0">
                    <EstadoServicioBadge activo={servicio.activo} />
                  </div>
                </div>

                <div className="mt-3 flex flex-col gap-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Tarifa por m²</span>
                    <span
                      className={cn(
                        "tabular-nums",
                        tieneTarifa ? "font-medium text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Refuerzo</span>
                    <span
                      className={cn(
                        "tabular-nums",
                        servicio.frecuenciaRefuerzoDias !== null
                          ? "font-medium text-foreground"
                          : "text-muted-foreground",
                      )}
                    >
                      {textoRefuerzo(servicio.frecuenciaRefuerzoDias)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Certificado</span>
                    <CertificadoBadge requiere={servicio.requiereCertificado} />
                  </div>
                </div>

                <div className="mt-3.5 border-t border-border pt-3">
                  <BotonesAccionServicioMovil
                    servicio={servicio}
                    onVer={(s) => toggleServicio(s.id)}
                    onEditar={(s) => abrirEdicionMovil(s.id)}
                    onToggleActivo={onToggleActivo}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}

      {selectedServicio ? (
        <PanelDetalleServicio
          servicio={selectedServicio}
          iniciarEnEdicion={seleccion?.iniciarEnEdicion ?? false}
          onEditandoChange={setPanelEditando}
          onToggleActivo={onToggleActivo}
          onClose={cerrarPanel}
        />
      ) : null}
    </div>
  );
}
