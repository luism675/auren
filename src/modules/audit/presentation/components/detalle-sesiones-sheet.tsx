"use client";

import type { SesionActividadDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFecha, formatHora } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { formatDuracion } from "./badge-accion-auditoria";
import { formatEntero, pluralizar } from "./formato-detalle-log";
import { Sheet } from "./sheet-auditoria";

export interface GrupoUsuarioSesiones {
  usuarioId: string;
  usuarioNombre: string;
  usuarioEmail: string;
  usuarioRol: SesionActividadDto["usuarioRol"];
  tieneActiva: boolean;
  ultimaSesion: SesionActividadDto;
  sesiones: SesionActividadDto[];
}

export interface DetalleSesionesSheetProps {
  grupo: GrupoUsuarioSesiones | null;
  onClose: () => void;
}

export function DetalleSesionesSheet({ grupo, onClose }: DetalleSesionesSheetProps) {
  const activasCount = grupo ? grupo.sesiones.filter((s) => s.activa).length : 0;
  const totalMinutos = grupo
    ? grupo.sesiones.reduce((acc, s) => acc + s.duracionMinutos, 0)
    : 0;

  return (
    <Sheet.Root open={grupo !== null} onClose={onClose}>
      {grupo ? (
        <>
          <Sheet.Header>
            <div className="flex flex-wrap items-center gap-2">
              <BadgeRolUsuario rol={grupo.usuarioRol} />
              <Badge variant={grupo.tieneActiva ? "success" : "neutral"} dot className="shrink-0">
                {grupo.tieneActiva ? "En línea" : "Cerrada"}
              </Badge>
            </div>
            <Sheet.Title><span dir="auto">{grupo.usuarioNombre}</span></Sheet.Title>
            <Sheet.Description>{grupo.usuarioEmail}</Sheet.Description>
          </Sheet.Header>

          <Sheet.Body className="flex flex-col gap-5">
            <dl className="grid grid-cols-1 gap-3 border-b border-border pb-4 sm:grid-cols-3">
              <div className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">Sesiones</dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                  {formatEntero(grupo.sesiones.length)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">Activas</dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                  {formatEntero(activasCount)}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">Tiempo total</dt>
                <dd className="mt-0.5 text-lg font-semibold text-foreground tabular-nums">
                  {formatDuracion(totalMinutos)}
                </dd>
              </div>
            </dl>

            <section aria-label="Historial de sesiones" className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-foreground">Historial de conexiones</h3>
              <ul className="divide-y divide-border border-t border-border">
                {grupo.sesiones.map((sesion) => (
                  <li key={sesion.id} className="flex flex-col gap-2 py-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1 text-xs tabular-nums">
                        <p className="font-medium text-foreground">
                          Inicio: {formatHora(sesion.inicioEn)}, {formatFecha(sesion.inicioEn)}
                        </p>
                        <p className="mt-0.5 text-muted-foreground">
                          {sesion.salidaEn
                            ? `Salida: ${formatHora(sesion.salidaEn)}, ${formatFecha(sesion.salidaEn)}`
                            : "Sesión activa actualmente"}
                        </p>
                      </div>
                      <Badge
                        variant={sesion.activa ? "success" : "neutral"}
                        dot
                        className="shrink-0"
                      >
                        {sesion.activa ? "En línea" : "Cerrada"}
                      </Badge>
                    </div>

                    <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <div className="flex items-center gap-1 font-medium text-foreground tabular-nums">
                        <dt className="sr-only">Duración</dt>
                        <dd>{formatDuracion(sesion.duracionMinutos)}</dd>
                      </div>
                      <div className="min-w-0 tabular-nums">
                        <dt className="sr-only">Acciones</dt>
                        <dd>{pluralizar(sesion.accionesCount, "acción", "acciones")}</dd>
                      </div>
                      <div className="min-w-0">
                        <dt className="sr-only">Dispositivo</dt>
                        <dd className="wrap-anywhere">{sesion.dispositivo}</dd>
                      </div>
                      <div className="min-w-0 font-mono text-[11px] tabular-nums">
                        <dt className="sr-only">IP</dt>
                        <dd className="wrap-anywhere">{sesion.ip}</dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </section>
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
