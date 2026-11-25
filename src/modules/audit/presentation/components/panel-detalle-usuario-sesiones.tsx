"use client";

import { Clock, Monitor, ShieldCheck, X } from "lucide-react";
import type { SesionActividadDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFecha, formatHora } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { formatDuracion } from "./badge-accion-auditoria";

export interface GrupoUsuarioSesiones {
  usuarioId: string;
  usuarioNombre: string;
  usuarioEmail: string;
  usuarioRol: SesionActividadDto["usuarioRol"];
  tieneActiva: boolean;
  ultimaSesion: SesionActividadDto;
  sesiones: SesionActividadDto[];
}

interface PanelDetalleUsuarioSesionesProps {
  grupo: GrupoUsuarioSesiones;
  onClose: () => void;
}

export function PanelDetalleUsuarioSesiones({
  grupo,
  onClose,
}: PanelDetalleUsuarioSesionesProps) {
  const activasCount = grupo.sesiones.filter((s) => s.activa).length;
  const totalMinutos = grupo.sesiones.reduce((acc, s) => acc + s.duracionMinutos, 0);

  return (
    <Card className="flex min-w-0 flex-1 flex-col overflow-hidden animate-in fade-in slide-in-from-right-4 duration-200 md:h-full md:min-h-0">
      <div className="flex items-start justify-between gap-3 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_50%,var(--card))] px-5 py-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-foreground">
              {grupo.usuarioNombre}
            </h3>
            <BadgeRolUsuario rol={grupo.usuarioRol} />
            <Badge variant={grupo.tieneActiva ? "success" : "neutral"} dot>
              {grupo.tieneActiva ? "En línea" : "Cerrada"}
            </Badge>
          </div>
          <p className="truncate text-xs text-muted-foreground">{grupo.usuarioEmail}</p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Cerrar detalle de sesiones"
          onClick={onClose}
          className="shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-3 border-b border-border px-5 py-3">
        <div className="rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
          <p className="text-[11px] font-medium text-muted-foreground">Sesiones</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-foreground">
            {grupo.sesiones.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
          <p className="text-[11px] font-medium text-muted-foreground">Activas</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-foreground">
            {activasCount}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
          <p className="text-[11px] font-medium text-muted-foreground">Tiempo total</p>
          <p className="mt-0.5 text-lg font-semibold tabular-nums text-foreground">
            {formatDuracion(totalMinutos)}
          </p>
        </div>
      </div>

      <div className="table-scroll min-h-0 flex-1 divide-y divide-border overflow-auto">
        {grupo.sesiones.map((sesion) => (
          <div
            key={sesion.id}
            className="flex flex-col gap-2 px-5 py-3.5 transition-colors hover:bg-surface-subtle/30 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3">
              <Badge variant={sesion.activa ? "success" : "neutral"} dot>
                {sesion.activa ? "En línea" : "Cerrada"}
              </Badge>
              <div className="space-y-0.5 text-xs tabular-nums">
                <p className="font-medium text-foreground">
                  Inicio: {formatHora(sesion.inicioEn)} · {formatFecha(sesion.inicioEn)}
                </p>
                <p className="text-muted-foreground">
                  {sesion.salidaEn
                    ? `Salida: ${formatHora(sesion.salidaEn)} · ${formatFecha(sesion.salidaEn)}`
                    : "Sesión activa actualmente"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-medium text-foreground tabular-nums">
                <Clock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                {formatDuracion(sesion.duracionMinutos)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                {sesion.dispositivo}
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {sesion.ip}
              </span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
