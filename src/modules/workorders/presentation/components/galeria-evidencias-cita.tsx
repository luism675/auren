"use client";

import { useState } from "react";
import { Camera, ExternalLink, RefreshCw, Trash2 } from "lucide-react";
import { formatFechaHora } from "@/shared/presentation/format";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";
import type { TipoEvidencia } from "../../contracts";
import { useEliminarEvidenciaOrden, useEvidenciasOrden } from "../hooks/use-ordenes";
import { ActionButton } from "./ui-primitivos-citas";

type FiltroEvidencia = "TODAS" | TipoEvidencia;

const TIPO_BADGE: Record<
  TipoEvidencia,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  ANTES: { label: "Antes", variant: "info" },
  DESPUES: { label: "Después", variant: "success" },
  PAGO: { label: "Pago / Comprobante", variant: "warning" },
  OTRA: { label: "Otra", variant: "neutral" },
};

const TABS_FILTRO: { key: FiltroEvidencia; label: string }[] = [
  { key: "TODAS", label: "Todas" },
  { key: "ANTES", label: "Antes" },
  { key: "DESPUES", label: "Después" },
  { key: "PAGO", label: "Pago" },
  { key: "OTRA", label: "Otra" },
];

export function GaleriaEvidenciasCita({
  ordenId,
  puedeEliminar = false,
}: {
  ordenId: string;
  puedeEliminar?: boolean;
}) {
  const query = useEvidenciasOrden(ordenId);
  const eliminarMutation = useEliminarEvidenciaOrden(ordenId);
  const [filtro, setFiltro] = useState<FiltroEvidencia>("TODAS");
  const [confirmandoId, setConfirmandoId] = useState<string | null>(null);

  const evidencias = query.data ?? [];
  const conteos: Record<FiltroEvidencia, number> = {
    TODAS: evidencias.length,
    ANTES: evidencias.filter((e) => e.tipo === "ANTES").length,
    DESPUES: evidencias.filter((e) => e.tipo === "DESPUES").length,
    PAGO: evidencias.filter((e) => e.tipo === "PAGO").length,
    OTRA: evidencias.filter((e) => e.tipo === "OTRA").length,
  };
  const evidenciasFiltradas =
    filtro === "TODAS" ? evidencias : evidencias.filter((e) => e.tipo === filtro);

  async function handleConfirmarEliminacion(evidenciaId: string) {
    try {
      await eliminarMutation.mutateAsync(evidenciaId);
      setConfirmandoId(null);
    } catch {
      // El error queda expuesto en eliminarMutation.error
    }
  }

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          <Camera className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Evidencias de campo</span>
        </h3>
        {evidencias.length > 0 ? (
          <span className="text-xs text-muted-foreground tabular-nums">
            {evidencias.length} {evidencias.length === 1 ? "foto" : "fotos"}
          </span>
        ) : null}
      </div>

      {evidencias.length > 0 ? (
        <div role="tablist" aria-label="Filtrar evidencias por tipo" className="flex flex-wrap gap-1.5">
          {TABS_FILTRO.map((tab) => {
            const activo = filtro === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activo}
                onClick={() => setFiltro(tab.key)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activo
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground",
                )}
              >
                <span>{tab.label}</span>
                <span className="tabular-nums opacity-75">{conteos[tab.key]}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {eliminarMutation.isError ? (
        <div className="rounded-xl border border-destructive/30 bg-destructive-soft/50 p-3 text-xs text-destructive">
          No pudimos eliminar la evidencia. Intenta de nuevo.
        </div>
      ) : null}

      {query.isLoading ? (
        <Skeleton className="h-24 w-full rounded-xl" />
      ) : query.isError ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive-soft/50 p-3.5 text-xs text-destructive">
          <span>No pudimos cargar las evidencias de esta cita.</span>
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void query.refetch()}
          >
            <RefreshCw aria-hidden="true" />
            <span>Reintentar</span>
          </ActionButton>
        </div>
      ) : evidencias.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-3.5 text-xs text-muted-foreground">
          Aún no hay fotos de campo registradas para esta cita.
        </div>
      ) : evidenciasFiltradas.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-3.5 text-xs text-muted-foreground">
          No hay evidencias registradas en esta categoría.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {evidenciasFiltradas.map((ev) => {
            const badge = TIPO_BADGE[ev.tipo];
            const confirmando = confirmandoId === ev.id;
            const eliminandoEsta =
              eliminarMutation.isPending && eliminarMutation.variables === ev.id;

            return (
              <article
                key={ev.id}
                className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"
              >
                <a
                  href={ev.ruta}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Abrir foto de evidencia ${badge.label} en tamaño completo`}
                  className="group block aspect-4/3 overflow-hidden bg-surface-subtle"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Las rutas dinámicas de uploads y Supabase no usan next/image */}
                  <img
                    src={ev.ruta}
                    alt={`Evidencia ${badge.label.toLowerCase()} de la cita`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                </a>
                <div className="flex flex-col gap-1.5 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <a
                      href={ev.ruta}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                    >
                      <span>Abrir</span>
                      <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                  <p className="truncate text-xs font-medium text-foreground">
                    {ev.subidaPorNombre ?? "Equipo de campo"}
                  </p>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      {formatFechaHora(ev.createdAt)}
                    </p>
                    {puedeEliminar && !confirmando ? (
                      <button
                        type="button"
                        onClick={() => setConfirmandoId(ev.id)}
                        aria-label={`Eliminar evidencia ${badge.label.toLowerCase()}`}
                        className="inline-flex items-center gap-1 rounded text-[11px] font-medium text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Trash2 className="size-3 shrink-0" aria-hidden="true" />
                        <span>Eliminar</span>
                      </button>
                    ) : null}
                  </div>
                  {puedeEliminar && confirmando ? (
                    <div className="mt-1 flex items-center justify-between gap-2 rounded-lg border border-destructive/30 bg-destructive-soft/40 px-2.5 py-1.5 text-xs">
                      <span className="font-medium text-destructive">¿Confirmar?</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={eliminandoEsta}
                          onClick={() => setConfirmandoId(null)}
                          className="rounded px-2 py-0.5 text-[11px] font-medium text-muted-foreground hover:text-foreground disabled:opacity-50"
                        >
                          Cancelar
                        </button>
                        <button
                          type="button"
                          disabled={eliminandoEsta}
                          onClick={() => void handleConfirmarEliminacion(ev.id)}
                          className="rounded bg-destructive px-2 py-0.5 text-[11px] font-medium text-destructive-foreground hover:opacity-90 disabled:opacity-50"
                        >
                          {eliminandoEsta ? "Eliminando..." : "Sí, eliminar"}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
