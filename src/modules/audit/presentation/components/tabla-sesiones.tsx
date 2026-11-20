"use client";

import type { SesionActividadDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFecha, formatFechaHora, formatHora } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";
import { formatDuracion } from "./badge-accion-auditoria";

export interface TablaSesionesProps {
  items: SesionActividadDto[];
}

const COLUMNAS = [
  { label: "Usuario", title: undefined },
  { label: "Estado", title: undefined },
  { label: "Inicio", title: undefined },
  { label: "Salida", title: undefined },
  { label: "Tiempo", title: "Tiempo en el sistema" },
  { label: "Actividad", title: undefined },
  { label: "Dispositivo / IP", title: undefined },
] as const;

function TableHeaderSesiones() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS.map((col, idx) => (
          <th
            key={col.label}
            scope="col"
            title={col.title}
            className={cn(
              "px-3 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-4 last:pr-4 xl:px-4 xl:first:pl-5 xl:last:pr-5",
              idx === COLUMNAS.length - 1 ? "text-right" : "",
            )}
          >
            {col.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function FechaApilada({ iso }: { iso: string }) {
  return (
    <div className="space-y-0.5 whitespace-nowrap tabular-nums">
      <p className="text-xs font-medium text-foreground">{formatHora(iso)}</p>
      <p className="text-[11px] text-muted-foreground">{formatFecha(iso)}</p>
    </div>
  );
}

function EstadoSesionBadge({ activa }: { activa: boolean }) {
  return (
    <Badge variant={activa ? "success" : "neutral"} dot>
      {activa ? "En línea" : "Cerrada"}
    </Badge>
  );
}

function textoActividad(accionesCount: number): string {
  return `${accionesCount} ${accionesCount === 1 ? "evento" : "eventos"}`;
}

export function TablaSesiones({ items }: TablaSesionesProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TableHeaderSesiones />
            <tbody className="divide-y divide-border">
              {items.map((sesion) => (
                <tr
                  key={sesion.id}
                  className="transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/40"
                >
                  <td className="py-3 pr-3 pl-4 align-middle xl:pr-4 xl:pl-5">
                    <div className="max-w-[195px] min-w-0 space-y-0.5 xl:max-w-[240px]">
                      <div className="flex items-center gap-1.5">
                        <span className="min-w-0 truncate font-medium text-foreground">
                          {sesion.usuarioNombre}
                        </span>
                        <BadgeRolUsuario rol={sesion.usuarioRol} />
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{sesion.usuarioEmail}</p>
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle whitespace-nowrap xl:px-4">
                    <EstadoSesionBadge activa={sesion.activa} />
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <FechaApilada iso={sesion.inicioEn} />
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    {sesion.salidaEn ? (
                      <FechaApilada iso={sesion.salidaEn} />
                    ) : (
                      <span className="text-xs font-medium whitespace-nowrap text-success">
                        Sesión activa
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-3 align-middle text-xs font-medium whitespace-nowrap text-foreground tabular-nums xl:px-4">
                    {formatDuracion(sesion.duracionMinutos)}
                  </td>
                  <td className="px-3 py-3 align-middle text-xs whitespace-nowrap text-muted-foreground tabular-nums xl:px-4">
                    {textoActividad(sesion.accionesCount)}
                  </td>
                  <td className="py-3 pr-4 pl-3 text-right align-middle xl:pr-5 xl:pl-4">
                    <div className="ml-auto max-w-[165px] space-y-0.5 xl:max-w-[200px]">
                      <p className="truncate text-xs font-medium text-foreground" title={sesion.dispositivo}>
                        {sesion.dispositivo}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">{sesion.ip}</p>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((sesion) => (
          <Card key={sesion.id} className="p-4">
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {sesion.usuarioNombre}
                </h3>
                <p className="truncate text-xs text-muted-foreground">{sesion.usuarioEmail}</p>
                <div className="pt-0.5">
                  <BadgeRolUsuario rol={sesion.usuarioRol} />
                </div>
              </div>
              <div className="shrink-0">
                <EstadoSesionBadge activa={sesion.activa} />
              </div>
            </div>

            <div className="mt-3 space-y-2 border-t border-border pt-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Tiempo en sistema</span>
                <span className="font-medium text-foreground tabular-nums">
                  {formatDuracion(sesion.duracionMinutos)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Inicio</span>
                <span className="text-foreground tabular-nums">{formatFechaHora(sesion.inicioEn)}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Salida</span>
                {sesion.salidaEn ? (
                  <span className="text-foreground tabular-nums">{formatFechaHora(sesion.salidaEn)}</span>
                ) : (
                  <span className="font-medium text-success">Sesión activa</span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Actividad</span>
                <span className="text-foreground tabular-nums">
                  {textoActividad(sesion.accionesCount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Dispositivo</span>
                <span className="text-right text-foreground">{sesion.dispositivo}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">IP</span>
                <span className="font-mono text-xs text-muted-foreground">{sesion.ip}</span>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

export function TablaSesionesSkeleton() {
  return (
    <>
      <Card
        className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col"
        aria-hidden="true"
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TableHeaderSesiones />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <tr key={index}>
                  <td className="py-3 pr-3 pl-4 align-middle xl:pr-4 xl:pl-5">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-40" />
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <Skeleton shape="pill" className="h-5 w-20" />
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <div className="space-y-1">
                      <Skeleton className="h-3.5 w-16" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <div className="space-y-1">
                      <Skeleton className="h-3.5 w-16" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <Skeleton className="h-4 w-16" />
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <Skeleton className="h-4 w-16" />
                  </td>
                  <td className="py-3 pr-4 pl-3 align-middle xl:pr-5 xl:pl-4">
                    <div className="flex flex-col items-end gap-1.5">
                      <Skeleton className="h-3.5 w-28" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <Card key={index} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-3 w-44" />
                <Skeleton shape="pill" className="h-5 w-24" />
              </div>
              <Skeleton shape="pill" className="h-5 w-20" />
            </div>
            <Skeleton className="h-24 w-full" />
          </Card>
        ))}
      </div>
    </>
  );
}
