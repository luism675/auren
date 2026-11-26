"use client";

import { Calendar, Globe, Layers, User, X } from "lucide-react";
import type { LogAuditoriaDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFechaHora } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { BadgeAccionAuditoria, etiquetaModulo } from "./badge-accion-auditoria";
import { BotonCopiarIp, DetalleCambiosLog } from "./detalle-cambios-log";
import { etiquetaTipoEntidad } from "./formato-detalle-log";

interface PanelDetalleLogProps {
  log: LogAuditoriaDto;
  onClose: () => void;
}

export function PanelDetalleLog({ log, onClose }: PanelDetalleLogProps) {
  return (
    <Card className="flex min-w-0 flex-1 flex-col overflow-hidden animate-in fade-in slide-in-from-right-4 duration-200 motion-reduce:animate-none md:h-full md:min-h-0">
      <div className="flex items-start justify-between gap-3 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_50%,var(--card))] px-5 py-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="min-w-0 text-base leading-snug font-semibold text-foreground wrap-anywhere">
              {log.entidadEtiqueta}
            </h3>
            <BadgeAccionAuditoria accion={log.accion} />
            <Badge variant="neutral" className="border border-border bg-card">
              <Layers className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>{etiquetaModulo(log.modulo)}</span>
            </Badge>
            <span className="text-xs font-medium text-muted-foreground">
              {etiquetaTipoEntidad(log.entidadTipo)}
            </span>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground wrap-anywhere">
            {log.resumen}
          </p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Cerrar detalle del evento"
          onClick={onClose}
          className="shrink-0"
        >
          <X className="size-4" aria-hidden="true" />
        </Button>
      </div>

      <dl className="grid grid-cols-1 gap-2.5 border-b border-border px-5 py-3 sm:grid-cols-2 xl:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2 sm:col-span-2 xl:col-span-1">
          <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <User className="size-3 shrink-0" aria-hidden="true" />
            <span>Usuario responsable</span>
          </dt>
          <dd className="flex min-w-0 flex-wrap items-center gap-1.5">
            <span className="min-w-0 text-sm font-semibold text-foreground wrap-anywhere">
              {log.usuarioNombre}
            </span>
            <BadgeRolUsuario rol={log.usuarioRol} />
          </dd>
        </div>

        <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
          <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Calendar className="size-3 shrink-0" aria-hidden="true" />
            <span>Fecha y hora</span>
          </dt>
          <dd className="text-sm font-semibold text-foreground tabular-nums">
            <time dateTime={log.fechaEn}>{formatFechaHora(log.fechaEn)}</time>
          </dd>
        </div>

        <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
          <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
            <Globe className="size-3 shrink-0" aria-hidden="true" />
            <span>Dirección IP</span>
          </dt>
          <dd className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <span className="min-w-0 font-mono text-xs font-semibold text-foreground wrap-anywhere tabular-nums">
              {log.ip}
            </span>
            <BotonCopiarIp key={log.id} ip={log.ip} />
          </dd>
        </div>
      </dl>

      <div className="table-scroll min-h-0 flex-1 overflow-auto px-5 py-4">
        <DetalleCambiosLog key={log.id} log={log} />
      </div>
    </Card>
  );
}
