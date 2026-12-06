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
  DetalleSesionesSheet,
  type GrupoUsuarioSesiones,
} from "./detalle-sesiones-sheet";
import { pluralizar } from "./formato-detalle-log";
import { PaginacionAuditoria } from "./paginacion-auditoria";

export interface TablaSesionesProps {
  items: SesionActividadDto[];
}

const POR_PAGINA = 50;
const COLUMNAS = [
  "Usuario",
  "Estado",
  "Sesiones",
  "Último inicio",
  "Tiempo",
  "Dispositivo / IP",
] as const;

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

function EstadoSesionBadge({ activa }: { activa: boolean }) {
  return (
    <Badge variant={activa ? "success" : "neutral"} dot className="shrink-0">
      {activa ? "En línea" : "Cerrada"}
    </Badge>
  );
}

export function TablaSesiones({ items }: TablaSesionesProps) {
  const [selectedUsuarioId, setSelectedUsuarioId] = useState<string | null>(null);
  const [pagina, setPagina] = useState(1);

  const grupos = useMemo(() => agruparPorUsuario(items), [items]);
  const totalPaginas = Math.max(1, Math.ceil(grupos.length / POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);

  const gruposPagina = useMemo(() => {
    const inicio = (paginaActual - 1) * POR_PAGINA;
    return grupos.slice(inicio, inicio + POR_PAGINA);
  }, [grupos, paginaActual]);

  const selectedGrupo = useMemo(
    () => grupos.find((g) => g.usuarioId === selectedUsuarioId) ?? null,
    [grupos, selectedUsuarioId],
  );

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Sesiones recientes agrupadas por usuario</caption>
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                {COLUMNAS.map((col, idx) => (
                  <th
                    key={col}
                    scope="col"
                    className={cn(
                      "px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
                      idx === COLUMNAS.length - 1 && "text-right",
                    )}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {gruposPagina.map((grupo) => {
                const seleccionado = grupo.usuarioId === selectedGrupo?.usuarioId;
                const sesion = grupo.ultimaSesion;
                return (
                  <tr
                    key={grupo.usuarioId}
                    onClick={() => setSelectedUsuarioId(grupo.usuarioId)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
                    )}
                  >
                    <td className="max-w-[280px] py-3 pr-4 pl-5 align-top">
                      <div className="flex min-w-0 flex-col items-start gap-1">
                        <div className="flex max-w-full min-w-0 items-center gap-1.5">
                          <button
                            type="button"
                            dir="auto"
                            onClick={(event) => {
                              event.stopPropagation();
                              setSelectedUsuarioId(grupo.usuarioId);
                            }}
                            aria-expanded={seleccionado}
                            title={grupo.usuarioNombre}
                            className="min-w-0 cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            {grupo.usuarioNombre}
                          </button>
                          <BadgeRolUsuario rol={grupo.usuarioRol} />
                        </div>
                        <span
                          title={grupo.usuarioEmail}
                          className="w-full truncate text-xs text-muted-foreground"
                        >
                          {grupo.usuarioEmail}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-3 align-top whitespace-nowrap">
                      <EstadoSesionBadge activa={grupo.tieneActiva} />
                    </td>

                    <td className="px-4 py-3 align-top text-xs font-medium whitespace-nowrap text-foreground tabular-nums">
                      {pluralizar(grupo.sesiones.length, "sesión", "sesiones")}
                    </td>

                    <td className="px-4 py-3 align-top whitespace-nowrap tabular-nums">
                      <time dateTime={sesion.inicioEn} className="block text-xs font-medium text-foreground">
                        {formatHora(sesion.inicioEn)}
                      </time>
                      <span className="block text-[11px] text-muted-foreground">
                        {formatFecha(sesion.inicioEn)}
                      </span>
                    </td>

                    <td className="px-4 py-3 align-top text-xs font-medium whitespace-nowrap text-foreground tabular-nums">
                      {formatDuracion(sesion.duracionMinutos)}
                    </td>

                    <td className="max-w-[260px] py-3 pr-5 pl-4 text-right align-top text-xs text-muted-foreground">
                      <div className="flex items-start justify-end gap-2">
                        <div className="min-w-0 flex-1">
                          <p title={sesion.dispositivo} className="truncate font-medium text-foreground">
                            {sesion.dispositivo}
                          </p>
                          <p title={sesion.ip} className="truncate font-mono text-[11px] tabular-nums">
                            {sesion.ip}
                          </p>
                        </div>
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
          total={grupos.length}
          onPaginaChange={setPagina}
        />
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {gruposPagina.map((grupo) => {
          const sesion = grupo.ultimaSesion;
          return (
            <button
              key={grupo.usuarioId}
              type="button"
              onClick={() => setSelectedUsuarioId(grupo.usuarioId)}
              className="flex w-full cursor-pointer flex-col gap-2 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-surface-subtle/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <div className="flex w-full items-start justify-between gap-2.5">
                <div className="min-w-0 flex-1">
                  <p dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
                    {grupo.usuarioNombre}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground wrap-anywhere">
                    {grupo.usuarioEmail}
                  </p>
                </div>
                <EstadoSesionBadge activa={grupo.tieneActiva} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground tabular-nums">
                <BadgeRolUsuario rol={grupo.usuarioRol} />
                <span>{pluralizar(grupo.sesiones.length, "sesión", "sesiones")}</span>
                <span>{formatDuracion(sesion.duracionMinutos)}</span>
              </div>

              <p className="text-[11px] text-muted-foreground wrap-anywhere">
                {sesion.dispositivo}
              </p>
            </button>
          );
        })}

        <PaginacionAuditoria
          pagina={paginaActual}
          porPagina={POR_PAGINA}
          total={grupos.length}
          onPaginaChange={setPagina}
        />
      </Card>

      <DetalleSesionesSheet
        grupo={selectedGrupo}
        onClose={() => setSelectedUsuarioId(null)}
      />
    </>
  );
}

export function TablaSesionesSkeleton() {
  return (
    <Card className="overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
      <div className="divide-y divide-border p-4">
        {[0, 1, 2, 3, 4].map((index) => (
          <div key={index} className="flex items-center justify-between gap-4 py-3">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-32" />
            </div>
            <Skeleton shape="pill" className="h-6 w-20" />
            <Skeleton className="hidden h-4 w-24 md:block" />
          </div>
        ))}
      </div>
    </Card>
  );
}
