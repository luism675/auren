"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronRight, Eye } from "lucide-react";
import type { LogAuditoriaDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFecha, formatFechaHora, formatHora } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeAccionAuditoria, etiquetaModulo } from "./badge-accion-auditoria";
import { ModalDetalleLog } from "./modal-detalle-log";
import { PanelDetalleLog } from "./panel-detalle-log";

export { TablaLogsSkeleton } from "./tabla-logs-skeleton";

export interface TablaLogsProps {
  items: LogAuditoriaDto[];
}

const COLUMNAS_COMPLETAS = ["Fecha", "Usuario", "Acción", "Módulo y entidad", "Resumen"] as const;

function TableHeaderLogs({ compacto }: { compacto: boolean }) {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {compacto ? (
          <>
            <th scope="col" className="w-full py-3 pr-2 pl-4 text-xs font-medium text-muted-foreground">
              Movimiento
            </th>
            <th
              scope="col"
              className="py-3 pr-4 pl-2 text-right text-xs font-medium whitespace-nowrap text-muted-foreground"
            >
              Acción
            </th>
          </>
        ) : (
          COLUMNAS_COMPLETAS.map((col) => (
            <th
              key={col}
              scope="col"
              className="px-3 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-4 last:pr-4 xl:px-4 xl:first:pl-5 xl:last:pr-5"
            >
              {col}
            </th>
          ))
        )}
      </tr>
    </thead>
  );
}

export function TablaLogs({ items }: TablaLogsProps) {
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [mobileLogId, setMobileLogId] = useState<string | null>(null);

  const selectedLog = useMemo(
    () => items.find((log) => log.id === selectedLogId) ?? null,
    [items, selectedLogId],
  );
  const mobileLog = useMemo(
    () => items.find((log) => log.id === mobileLogId) ?? null,
    [items, mobileLogId],
  );
  const compacto = selectedLog !== null;

  function toggleLog(id: string) {
    setSelectedLogId((prev) => (prev === id ? null : id));
  }

  useEffect(() => {
    if (!selectedLog) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setSelectedLogId(null);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedLog]);

  useEffect(() => {
    if (!mobileLogId || typeof window === "undefined") return;
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    function syncBreakpoint(matches: boolean) {
      if (!matches) return;
      setSelectedLogId(mobileLogId);
      setMobileLogId(null);
    }
    syncBreakpoint(mediaQuery.matches);
    const handler = (event: MediaQueryListEvent) => syncBreakpoint(event.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, [mobileLogId]);

  return (
    <>
      <div className="hidden min-h-0 flex-1 gap-4 md:flex md:h-full">
        <Card
          className={cn(
            "flex flex-col overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:h-full md:min-h-0",
            compacto ? "md:w-[34%] md:shrink-0 lg:w-[32%]" : "w-full flex-1",
          )}
        >
          <div className="table-scroll min-h-0 flex-1 overflow-auto">
            <table className="w-full border-collapse text-left text-sm">
              <TableHeaderLogs compacto={compacto} />
              <tbody className="divide-y divide-border">
                {items.map((log) => {
                  const seleccionado = log.id === selectedLog?.id;
                  const triggerLabel = `${seleccionado ? "Cerrar" : "Ver"} detalle de ${log.entidadEtiqueta}`;
                  return (
                    <tr
                      key={log.id}
                      onClick={() => toggleLog(log.id)}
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
                                  toggleLog(log.id);
                                }}
                                aria-expanded={seleccionado}
                                aria-label={triggerLabel}
                                className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {log.entidadEtiqueta}
                              </button>
                              <span className="w-full truncate text-xs text-muted-foreground tabular-nums">
                                {formatHora(log.fechaEn)} · {etiquetaModulo(log.modulo)} ·{" "}
                                {log.usuarioNombre}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 pr-4 pl-2 align-middle whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <BadgeAccionAuditoria accion={log.accion} />
                              <ChevronRight
                                className={cn(
                                  "size-4 shrink-0 text-muted-foreground transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                                  seleccionado && "text-primary",
                                )}
                                aria-hidden="true"
                              />
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="py-3 pr-3 pl-4 align-middle whitespace-nowrap tabular-nums xl:pr-4 xl:pl-5">
                            <p className="text-xs font-medium text-foreground">
                              {formatHora(log.fechaEn)}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {formatFecha(log.fechaEn)}
                            </p>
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
                            <div className="flex max-w-[195px] min-w-0 flex-col items-start gap-0.5 xl:max-w-[245px]">
                              <p className="w-full truncate text-xs font-medium text-muted-foreground">
                                {etiquetaModulo(log.modulo)}
                              </p>
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  toggleLog(log.id);
                                }}
                                aria-expanded={seleccionado}
                                aria-label={triggerLabel}
                                className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                              >
                                {log.entidadEtiqueta}
                              </button>
                            </div>
                          </td>
                          <td className="py-3 pr-4 pl-3 align-middle xl:pr-5 xl:pl-4">
                            <p className="max-w-xs text-xs leading-5 text-foreground/90 xl:max-w-md xl:text-sm">
                              {log.resumen}
                            </p>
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

        {selectedLog ? (
          <PanelDetalleLog log={selectedLog} onClose={() => setSelectedLogId(null)} />
        ) : null}
      </div>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((log) => (
          <Card key={log.id} className="p-4">
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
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

            <div className="mt-3 flex flex-col gap-1.5 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2.5 text-xs">
              <p className="font-medium text-muted-foreground">{etiquetaModulo(log.modulo)}</p>
              <p className="font-semibold text-foreground wrap-anywhere">{log.entidadEtiqueta}</p>
              <p className="text-sm leading-5 text-foreground/90">{log.resumen}</p>
            </div>

            <div className="mt-3 border-t border-border pt-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMobileLogId(log.id)}
                className="w-full"
              >
                <Eye className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Ver detalle</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <ModalDetalleLog log={mobileLog} onClose={() => setMobileLogId(null)} />
    </>
  );
}
