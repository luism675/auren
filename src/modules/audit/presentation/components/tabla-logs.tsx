"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { LogAuditoriaDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFecha, formatFechaHora, formatHora } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeAccionAuditoria, etiquetaModulo } from "./badge-accion-auditoria";
import { DetalleLogSheet } from "./detalle-log-sheet";
import { PaginacionAuditoria } from "./paginacion-auditoria";

export { TablaLogsSkeleton } from "./tabla-logs-skeleton";

export interface TablaLogsProps {
  items: LogAuditoriaDto[];
}

const POR_PAGINA = 50;
const COLUMNAS = ["Fecha", "Usuario", "Acción", "Registro", "Resumen"] as const;

export function TablaLogs({ items }: TablaLogsProps) {
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);

  const totalPaginas = Math.max(1, Math.ceil(items.length / POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);

  const itemsPagina = useMemo(() => {
    const inicio = (paginaActual - 1) * POR_PAGINA;
    return items.slice(inicio, inicio + POR_PAGINA);
  }, [items, paginaActual]);

  const selectedLog = useMemo(
    () => items.find((log) => log.id === selectedLogId) ?? null,
    [items, selectedLogId],
  );

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Registro cronológico de cambios en el sistema</caption>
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
              {itemsPagina.map((log) => {
                const seleccionado = log.id === selectedLog?.id;
                return (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLogId(log.id)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
                    )}
                  >
                    <td className="py-3 pr-4 pl-5 align-top whitespace-nowrap tabular-nums">
                      <time dateTime={log.fechaEn} className="block text-xs font-medium text-foreground">
                        {formatHora(log.fechaEn)}
                      </time>
                      <span className="block text-[11px] text-muted-foreground">
                        {formatFecha(log.fechaEn)}
                      </span>
                    </td>

                    <td className="max-w-[220px] px-4 py-3 align-top">
                      <div className="flex min-w-0 flex-col items-start gap-1">
                        <span
                          dir="auto"
                          title={log.usuarioNombre}
                          className="w-full truncate font-medium text-foreground"
                        >
                          {log.usuarioNombre}
                        </span>
                        <BadgeRolUsuario rol={log.usuarioRol} />
                      </div>
                    </td>

                    <td className="px-4 py-3 align-top whitespace-nowrap">
                      <BadgeAccionAuditoria accion={log.accion} />
                    </td>

                    <td className="max-w-[260px] px-4 py-3 align-top">
                      <div className="flex min-w-0 flex-col items-start gap-0.5">
                        <span className="text-xs font-medium text-muted-foreground">
                          {etiquetaModulo(log.modulo)}
                        </span>
                        <button
                          type="button"
                          dir="auto"
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelectedLogId(log.id);
                          }}
                          aria-expanded={seleccionado}
                          title={log.entidadEtiqueta}
                          className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {log.entidadEtiqueta}
                        </button>
                      </div>
                    </td>

                    <td className="min-w-52 py-3 pr-5 pl-4 align-top">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          dir="auto"
                          title={log.resumen}
                          className="line-clamp-2 min-w-0 flex-1 text-xs leading-5 text-foreground/90 wrap-anywhere xl:text-sm"
                        >
                          {log.resumen}
                        </p>
                        <ChevronRight
                          className="mt-0.5 size-4 shrink-0 text-muted-foreground/70"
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

        <PaginacionAuditoria
          pagina={paginaActual}
          porPagina={POR_PAGINA}
          total={items.length}
          onPaginaChange={setPagina}
        />
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {itemsPagina.map((log) => (
          <button
            key={log.id}
            type="button"
            onClick={() => setSelectedLogId(log.id)}
            className="flex w-full cursor-pointer flex-col gap-2 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-surface-subtle/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <div className="flex w-full items-start justify-between gap-2.5">
              <div className="min-w-0 flex-1">
                <p dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
                  {log.entidadEtiqueta}
                </p>
                <p dir="auto" className="mt-0.5 text-xs text-muted-foreground wrap-anywhere">
                  {log.usuarioNombre}
                </p>
              </div>
              <BadgeAccionAuditoria accion={log.accion} />
            </div>

            <p dir="auto" className="line-clamp-2 text-xs leading-5 text-foreground/90 wrap-anywhere">
              {log.resumen}
            </p>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground tabular-nums">
              <BadgeRolUsuario rol={log.usuarioRol} />
              <span>{etiquetaModulo(log.modulo)}</span>
              <time dateTime={log.fechaEn}>{formatFechaHora(log.fechaEn)}</time>
            </div>
          </button>
        ))}

        <PaginacionAuditoria
          pagina={paginaActual}
          porPagina={POR_PAGINA}
          total={items.length}
          onPaginaChange={setPagina}
        />
      </Card>

      <DetalleLogSheet log={selectedLog} onClose={() => setSelectedLogId(null)} />
    </>
  );
}
