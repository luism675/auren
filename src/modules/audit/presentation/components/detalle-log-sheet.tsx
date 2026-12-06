"use client";

import type { LogAuditoriaDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFechaHora } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { BadgeAccionAuditoria, etiquetaModulo } from "./badge-accion-auditoria";
import { BotonCopiarIp, DetalleCambiosLog } from "./detalle-cambios-log";
import { etiquetaTipoEntidad } from "./formato-detalle-log";
import { Sheet } from "./sheet-auditoria";

export interface DetalleLogSheetProps {
  log: LogAuditoriaDto | null;
  onClose: () => void;
}

export function DetalleLogSheet({ log, onClose }: DetalleLogSheetProps) {
  return (
    <Sheet.Root open={log !== null} onClose={onClose}>
      {log ? (
        <>
          <Sheet.Header>
            <div className="flex flex-wrap items-center gap-2">
              <BadgeAccionAuditoria accion={log.accion} />
              <Badge variant="neutral" className="shrink-0">
                {etiquetaModulo(log.modulo)}
              </Badge>
              <span className="text-xs font-medium text-muted-foreground">
                {etiquetaTipoEntidad(log.entidadTipo)}
              </span>
            </div>
            <Sheet.Title><span dir="auto">{log.entidadEtiqueta}</span></Sheet.Title>
            <Sheet.Description><span dir="auto">{log.resumen}</span></Sheet.Description>
          </Sheet.Header>

          <Sheet.Body className="flex flex-col gap-5">
            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-b border-border pb-4 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                <dt className="text-xs font-medium text-muted-foreground">Usuario responsable</dt>
                <dd className="flex min-w-0 flex-wrap items-center gap-2">
                  <span dir="auto" className="min-w-0 text-sm font-semibold text-foreground wrap-anywhere">
                    {log.usuarioNombre}
                  </span>
                  <BadgeRolUsuario rol={log.usuarioRol} />
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">Fecha y hora</dt>
                <dd className="text-sm font-medium text-foreground tabular-nums">
                  <time dateTime={log.fechaEn}>{formatFechaHora(log.fechaEn)}</time>
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">Dirección IP</dt>
                <dd className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                  <span className="min-w-0 font-mono text-xs font-medium text-foreground wrap-anywhere tabular-nums">
                    {log.ip}
                  </span>
                  <BotonCopiarIp key={log.id} ip={log.ip} />
                </dd>
              </div>
            </dl>

            <DetalleCambiosLog key={log.id} log={log} />
          </Sheet.Body>

          <Sheet.Footer>
            <Button type="button" variant="outline" onClick={onClose} className="w-full sm:w-auto">
              Cerrar
            </Button>
          </Sheet.Footer>
        </>
      ) : null}
    </Sheet.Root>
  );
}
