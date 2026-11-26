"use client";

import { Calendar, Globe, Layers, User } from "lucide-react";
import type { LogAuditoriaDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFechaHora } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { BadgeAccionAuditoria, etiquetaModulo } from "./badge-accion-auditoria";
import { BotonCopiarIp, DetalleCambiosLog } from "./detalle-cambios-log";
import { etiquetaTipoEntidad } from "./formato-detalle-log";

export interface ModalDetalleLogProps {
  log: LogAuditoriaDto | null;
  onClose: () => void;
}

function ContenidoModalLog({ log, onClose }: { log: LogAuditoriaDto; onClose: () => void }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3.5 rounded-xl border border-border bg-surface-subtle/35 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/80 pb-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <BadgeAccionAuditoria accion={log.accion} />
            <Badge variant="neutral" className="border border-border bg-card">
              <Layers className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>{etiquetaModulo(log.modulo)}</span>
            </Badge>
            <span className="text-xs font-medium text-muted-foreground">
              {etiquetaTipoEntidad(log.entidadTipo)}
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground tabular-nums">
            <Calendar className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <time dateTime={log.fechaEn}>{formatFechaHora(log.fechaEn)}</time>
          </div>
        </div>

        <dl className="grid gap-3.5 text-sm sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <User className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Usuario responsable</span>
            </dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="min-w-0 font-semibold text-foreground wrap-anywhere">
                {log.usuarioNombre}
              </span>
              <BadgeRolUsuario rol={log.usuarioRol} />
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Globe className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Dirección IP</span>
            </dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-foreground wrap-anywhere tabular-nums">
                {log.ip}
              </span>
              <BotonCopiarIp ip={log.ip} />
            </dd>
          </div>
        </dl>
      </div>

      <DetalleCambiosLog log={log} />

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} className="w-full sm:w-auto">
          Cerrar
        </Button>
      </div>
    </div>
  );
}

export function ModalDetalleLog({ log, onClose }: ModalDetalleLogProps) {
  return (
    <Dialog
      open={log !== null}
      onClose={onClose}
      title={log ? log.entidadEtiqueta : "Detalle del evento"}
      description={log ? log.resumen : undefined}
      size="lg"
    >
      {log ? <ContenidoModalLog key={log.id} log={log} onClose={onClose} /> : null}
    </Dialog>
  );
}
