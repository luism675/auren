"use client";

import { Camera, ExternalLink, RefreshCw } from "lucide-react";
import { formatFechaHora } from "@/shared/presentation/format";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import type { TipoEvidencia } from "../../contracts";
import { useEvidenciasOrden } from "../hooks/use-ordenes";
import { ActionButton } from "./ui-primitivos-citas";

const TIPO_BADGE: Record<
  TipoEvidencia,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  ANTES: { label: "Antes", variant: "info" },
  DESPUES: { label: "Después", variant: "success" },
  OTRA: { label: "Otra", variant: "neutral" },
};

export function GaleriaEvidenciasCita({ ordenId }: { ordenId: string }) {
  const query = useEvidenciasOrden(ordenId);
  const evidencias = query.data ?? [];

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
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {evidencias.map((ev) => {
            const badge = TIPO_BADGE[ev.tipo];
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
                <div className="flex flex-col gap-1 p-2.5">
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
                  <p className="text-[11px] text-muted-foreground tabular-nums">
                    {formatFechaHora(ev.createdAt)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
