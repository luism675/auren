"use client";

import { Eye, Pencil, Power } from "lucide-react";
import type { ServicioDto } from "../../contracts";
import { formatRangoM2 } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

export interface TablaServiciosProps {
  items: ServicioDto[];
  onVer: (s: ServicioDto) => void;
  onEditar: (s: ServicioDto) => void;
  onToggleActivo: (s: ServicioDto) => void;
}

const COLUMNAS = [
  { label: "Servicio", align: "text-left" },
  { label: "Tarifa por m²", align: "text-left" },
  { label: "Refuerzo", align: "text-left" },
  { label: "Certificado", align: "text-left" },
  { label: "Estado", align: "text-left" },
  { label: "Acciones", align: "text-right" },
] as const;

function textoRefuerzo(dias: number | null): string {
  return dias !== null ? `Cada ${dias} días` : "Sin frecuencia";
}

function TablaHead() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS.map((col) => (
          <th
            key={col.label}
            scope="col"
            className={cn(
              "px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
              col.align,
            )}
          >
            {col.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function CertificadoBadge({ requiere }: { requiere: boolean }) {
  return <Badge variant={requiere ? "info" : "neutral"}>{requiere ? "Requiere" : "Opcional"}</Badge>;
}

function EstadoBadge({ activo }: { activo: boolean }) {
  return (
    <Badge variant={activo ? "success" : "neutral"} dot>
      {activo ? "Activo" : "Inactivo"}
    </Badge>
  );
}

function AccionesServicio({
  servicio,
  onVer,
  onEditar,
  onToggleActivo,
}: {
  servicio: ServicioDto;
  onVer: (s: ServicioDto) => void;
  onEditar: (s: ServicioDto) => void;
  onToggleActivo: (s: ServicioDto) => void;
}) {
  const accionEstado = servicio.activo ? "Desactivar" : "Activar";
  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Button type="button" variant="ghost" size="sm" onClick={() => onVer(servicio)} aria-label={`Ver ${servicio.nombre}`}>
        <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Ver</span>
      </Button>
      <Button type="button" variant="ghost" size="sm" onClick={() => onEditar(servicio)} aria-label={`Editar ${servicio.nombre}`}>
        <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Editar</span>
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={() => onToggleActivo(servicio)} aria-label={`${accionEstado} ${servicio.nombre}`}>
        <Power className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{accionEstado}</span>
      </Button>
    </div>
  );
}

export function TablaServicios({ items, onVer, onEditar, onToggleActivo }: TablaServiciosProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Catálogo de servicios de fumigación</caption>
            <TablaHead />
            <tbody className="divide-y divide-border">
              {items.map((servicio) => (
                <tr key={servicio.id} className="transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/40">
                  <td className="max-w-[360px] py-3.5 pr-4 pl-5 align-middle">
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate font-medium text-foreground">{servicio.nombre}</p>
                      <p className="truncate text-xs text-muted-foreground">{servicio.descripcion ?? "Sin descripción"}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                    <span
                      className={cn(
                        "tabular-nums",
                        servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null
                          ? "font-medium text-foreground"
                          : "text-xs text-muted-foreground",
                      )}
                    >
                      {formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                    <span className={cn("tabular-nums", servicio.frecuenciaRefuerzoDias !== null ? "text-foreground" : "text-xs text-muted-foreground")}>
                      {textoRefuerzo(servicio.frecuenciaRefuerzoDias)}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                    <CertificadoBadge requiere={servicio.requiereCertificado} />
                  </td>
                  <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                    <EstadoBadge activo={servicio.activo} />
                  </td>
                  <td className="py-3.5 pr-5 pl-4 align-middle whitespace-nowrap">
                    <AccionesServicio servicio={servicio} onVer={onVer} onEditar={onEditar} onToggleActivo={onToggleActivo} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((servicio) => (
          <Card key={servicio.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="text-base leading-snug font-semibold break-words text-foreground">{servicio.nombre}</h3>
                {servicio.descripcion ? (
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">{servicio.descripcion}</p>
                ) : null}
              </div>
              <div className="shrink-0">
                <EstadoBadge activo={servicio.activo} />
              </div>
            </div>

            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Tarifa por m²</span>
                <span
                  className={cn(
                    "tabular-nums",
                    servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null
                      ? "font-medium text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Refuerzo</span>
                <span className={cn("tabular-nums", servicio.frecuenciaRefuerzoDias !== null ? "font-medium text-foreground" : "text-muted-foreground")}>
                  {textoRefuerzo(servicio.frecuenciaRefuerzoDias)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Certificado</span>
                <CertificadoBadge requiere={servicio.requiereCertificado} />
              </div>
            </div>

            <div className="mt-3.5 border-t border-border pt-3">
              <AccionesServicio servicio={servicio} onVer={onVer} onEditar={onEditar} onToggleActivo={onToggleActivo} />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

export function TablaServiciosSkeleton() {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TablaHead />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <tr key={index}>
                  <td className="py-4 pr-4 pl-5 align-middle">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-48" />
                      <Skeleton className="h-3 w-64" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-middle"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-4 py-4 align-middle"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-4 py-4 align-middle"><Skeleton shape="pill" className="h-5 w-20" /></td>
                  <td className="px-4 py-4 align-middle"><Skeleton shape="pill" className="h-5 w-18" /></td>
                  <td className="py-4 pr-5 pl-4 align-middle">
                    <div className="flex justify-end gap-1.5">
                      <Skeleton className="h-9 w-16 rounded-xl" />
                      <Skeleton className="h-9 w-18 rounded-xl" />
                      <Skeleton className="h-9 w-24 rounded-xl" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-3 md:hidden" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <Card key={index} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3.5 w-full" />
              </div>
              <Skeleton shape="pill" className="h-5 w-16 shrink-0" />
            </div>
            <div className="space-y-2 pt-1">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-4/5" />
            </div>
            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Skeleton className="h-9 w-16 rounded-xl" />
              <Skeleton className="h-9 w-18 rounded-xl" />
              <Skeleton className="h-9 w-24 rounded-xl" />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}
