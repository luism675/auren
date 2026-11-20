"use client";

import { Eye } from "lucide-react";
import type { LogAuditoriaDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFecha, formatFechaHora, formatHora } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeAccionAuditoria, etiquetaModulo } from "./badge-accion-auditoria";

export interface TablaLogsProps {
  items: LogAuditoriaDto[];
  onVerDetalle: (log: LogAuditoriaDto) => void;
}

const COLUMNAS = [
  "Fecha",
  "Usuario",
  "Acción",
  "Módulo y entidad",
  "Resumen",
  "Detalle",
] as const;

function TableHeaderLogs() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS.map((col, idx) => (
          <th
            key={col}
            scope="col"
            className={cn(
              "px-3 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-4 last:pr-4 xl:px-4 xl:first:pl-5 xl:last:pr-5",
              idx === COLUMNAS.length - 1 ? "text-right" : "",
            )}
          >
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function TablaLogs({ items, onVerDetalle }: TablaLogsProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TableHeaderLogs />
            <tbody className="divide-y divide-border">
              {items.map((log) => (
                <tr
                  key={log.id}
                  className="transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/40"
                >
                  <td className="py-3 pr-3 pl-4 align-middle whitespace-nowrap tabular-nums xl:pr-4 xl:pl-5">
                    <p className="text-xs font-medium text-foreground">{formatHora(log.fechaEn)}</p>
                    <p className="text-[11px] text-muted-foreground">{formatFecha(log.fechaEn)}</p>
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <div className="flex max-w-[175px] flex-col items-start gap-1 xl:max-w-[210px]">
                      <span className="w-full truncate font-medium text-foreground">
                        {log.usuarioNombre}
                      </span>
                      <BadgeRolUsuario rol={log.usuarioRol} />
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle whitespace-nowrap xl:px-4">
                    <BadgeAccionAuditoria accion={log.accion} />
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <div className="max-w-[185px] min-w-0 space-y-0.5 xl:max-w-[235px]">
                      <p className="truncate text-xs font-medium text-muted-foreground">
                        {etiquetaModulo(log.modulo)}
                      </p>
                      <p className="truncate font-medium text-foreground">{log.entidadEtiqueta}</p>
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <p className="max-w-xs text-xs leading-5 text-foreground/90 xl:max-w-sm xl:text-sm">
                      {log.resumen}
                    </p>
                  </td>
                  <td className="py-3 pr-4 pl-3 text-right align-middle whitespace-nowrap xl:pr-5 xl:pl-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onVerDetalle(log)}
                      aria-label={`Ver detalle de ${log.entidadEtiqueta}`}
                    >
                      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Detalle</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((log) => (
          <Card key={log.id} className="p-4">
            <div className="flex items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {log.usuarioNombre}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <BadgeRolUsuario rol={log.usuarioRol} />
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {formatFechaHora(log.fechaEn)}
                  </span>
                </div>
              </div>
              <div className="shrink-0">
                <BadgeAccionAuditoria accion={log.accion} />
              </div>
            </div>

            <div className="mt-3 space-y-1.5 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2.5 text-xs">
              <p className="font-medium text-muted-foreground">{etiquetaModulo(log.modulo)}</p>
              <p className="font-semibold text-foreground">{log.entidadEtiqueta}</p>
              <p className="text-sm leading-5 text-foreground/90">{log.resumen}</p>
            </div>

            <div className="mt-3 border-t border-border pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onVerDetalle(log)}
                className="w-full"
              >
                <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Ver detalle</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

export function TablaLogsSkeleton() {
  return (
    <>
      <Card
        className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col"
        aria-hidden="true"
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TableHeaderLogs />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <tr key={index}>
                  <td className="py-3 pr-3 pl-4 align-middle xl:pr-4 xl:pl-5">
                    <div className="space-y-1">
                      <Skeleton className="h-3.5 w-16" />
                      <Skeleton className="h-3 w-20" />
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton shape="pill" className="h-5 w-16" />
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <Skeleton shape="pill" className="h-5 w-16" />
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <div className="space-y-1.5">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-4 w-36" />
                    </div>
                  </td>
                  <td className="px-3 py-3 align-middle xl:px-4">
                    <Skeleton className="h-4 w-48" />
                  </td>
                  <td className="py-3 pr-4 pl-3 align-middle xl:pr-5 xl:pl-4">
                    <div className="flex justify-end">
                      <Skeleton className="h-9 w-20" />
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
                <Skeleton shape="pill" className="h-5 w-24" />
              </div>
              <Skeleton shape="pill" className="h-5 w-16" />
            </div>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-9 w-full" />
          </Card>
        ))}
      </div>
    </>
  );
}
