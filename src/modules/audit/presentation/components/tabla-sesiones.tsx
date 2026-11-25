"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { SesionActividadDto } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatFecha, formatHora } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";
import { formatDuracion } from "./badge-accion-auditoria";
import {
  PanelDetalleUsuarioSesiones,
  type GrupoUsuarioSesiones,
} from "./panel-detalle-usuario-sesiones";

export interface TablaSesionesProps {
  items: SesionActividadDto[];
}

function agruparPorUsuario(items: SesionActividadDto[]): GrupoUsuarioSesiones[] {
  const mapa = new Map<string, GrupoUsuarioSesiones>();

  for (const sesion of items) {
    const existente = mapa.get(sesion.usuarioId);
    if (!existente) {
      mapa.set(sesion.usuarioId, {
        usuarioId: sesion.usuarioId,
        usuarioNombre: sesion.usuarioNombre,
        usuarioEmail: sesion.usuarioEmail,
        usuarioRol: sesion.usuarioRol,
        tieneActiva: sesion.activa,
        ultimaSesion: sesion,
        sesiones: [sesion],
      });
    } else {
      existente.sesiones.push(sesion);
      if (sesion.activa) existente.tieneActiva = true;
    }
  }

  return [...mapa.values()];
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

export function TablaSesiones({ items }: TablaSesionesProps) {
  const [selectedUsuarioId, setSelectedUsuarioId] = useState<string | null>(null);
  const grupos = useMemo(() => agruparPorUsuario(items), [items]);
  const selectedGrupo = useMemo(
    () => grupos.find((g) => g.usuarioId === selectedUsuarioId) ?? null,
    [grupos, selectedUsuarioId],
  );
  const compacto = selectedGrupo !== null;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:flex-row">
      <Card
        className={cn(
          "flex flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-full md:min-h-0",
          compacto ? "w-full md:w-[34%] md:shrink-0 lg:w-[32%]" : "w-full flex-1",
        )}
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                <th scope="col" className="py-3 pr-3 pl-4 text-xs font-medium text-muted-foreground xl:pl-5">
                  Usuario
                </th>
                <th scope="col" className="px-3 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground">
                  Estado
                </th>
                {!compacto ? (
                  <>
                    <th scope="col" className="hidden px-3 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground md:table-cell">
                      Sesiones
                    </th>
                    <th scope="col" className="hidden px-3 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground md:table-cell">
                      Último inicio
                    </th>
                    <th scope="col" className="hidden px-3 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground lg:table-cell">
                      Tiempo
                    </th>
                    <th scope="col" className="hidden py-3 pr-4 pl-3 text-right text-xs font-medium whitespace-nowrap text-muted-foreground xl:table-cell xl:pr-5">
                      Dispositivo / IP
                    </th>
                  </>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {grupos.map((grupo) => {
                const seleccionado = grupo.usuarioId === selectedGrupo?.usuarioId;
                const sesion = grupo.ultimaSesion;
                return (
                  <tr
                    key={grupo.usuarioId}
                    onClick={() =>
                      setSelectedUsuarioId((prev) =>
                        prev === grupo.usuarioId ? null : grupo.usuarioId,
                      )
                    }
                    className={cn(
                      "cursor-pointer transition-colors duration-150",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "hover:bg-surface-subtle/40",
                    )}
                  >
                    <td className="py-3 pr-3 pl-4 align-middle xl:pl-5">
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="min-w-0 truncate font-medium text-foreground">
                            {grupo.usuarioNombre}
                          </span>
                          <BadgeRolUsuario rol={grupo.usuarioRol} />
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {grupo.usuarioEmail}
                        </p>
                      </div>
                    </td>
                    <td className="px-3 py-3 align-middle whitespace-nowrap">
                      <div className="flex items-center justify-between gap-2">
                        <EstadoSesionBadge activa={grupo.tieneActiva} />
                        {compacto ? (
                          <ChevronRight
                            className={cn(
                              "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                              seleccionado && "text-primary",
                            )}
                            aria-hidden="true"
                          />
                        ) : null}
                      </div>
                    </td>
                    {!compacto ? (
                      <>
                        <td className="hidden px-3 py-3 align-middle text-xs font-medium tabular-nums text-foreground md:table-cell">
                          {grupo.sesiones.length}{" "}
                          {grupo.sesiones.length === 1 ? "sesión" : "sesiones"}
                        </td>
                        <td className="hidden px-3 py-3 align-middle md:table-cell">
                          <FechaApilada iso={sesion.inicioEn} />
                        </td>
                        <td className="hidden px-3 py-3 align-middle text-xs font-medium tabular-nums text-foreground lg:table-cell">
                          {formatDuracion(sesion.duracionMinutos)}
                        </td>
                        <td className="hidden py-3 pr-4 pl-3 text-right align-middle text-xs text-muted-foreground xl:table-cell xl:pr-5">
                          <p className="font-medium text-foreground">{sesion.dispositivo}</p>
                          <p className="font-mono text-[11px]">{sesion.ip}</p>
                        </td>
                      </>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedGrupo ? (
        <PanelDetalleUsuarioSesiones
          grupo={selectedGrupo}
          onClose={() => setSelectedUsuarioId(null)}
        />
      ) : null}
    </div>
  );
}

export function TablaSesionesSkeleton() {
  return (
    <Card className="overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
      <div className="divide-y divide-border p-4">
        {[0, 1, 2, 3, 4].map((index) => (
          <div key={index} className="flex items-center justify-between gap-4 py-3">
            <div className="space-y-2">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="hidden h-4 w-24 md:block" />
          </div>
        ))}
      </div>
    </Card>
  );
}
