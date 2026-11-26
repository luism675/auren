"use client";

import { ArrowRight } from "lucide-react";
import { cn } from "@/shared/presentation/ui/utils";
import { Badge } from "@/shared/presentation/ui/badge";
import { DIFF_BADGE, type FilaDiff, type SnapshotCampo } from "./formato-detalle-log";

export function GridSnapshot({
  campos,
  variante,
}: {
  campos: SnapshotCampo[];
  variante: "neutral" | "eliminado";
}) {
  return (
    <dl
      className={cn(
        "grid gap-x-6 gap-y-3.5 rounded-xl border p-4 sm:grid-cols-2",
        variante === "eliminado"
          ? "border-destructive/25 bg-destructive-soft/20"
          : "border-border bg-card",
      )}
    >
      {campos.map((campo) => (
        <div key={campo.clave} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-xs font-medium text-muted-foreground">{campo.etiqueta}</dt>
          <dd
            className={cn(
              "text-sm wrap-anywhere whitespace-pre-wrap tabular-nums",
              campo.vacio
                ? "italic text-muted-foreground"
                : variante === "eliminado"
                  ? "font-medium text-destructive"
                  : "font-medium text-foreground",
            )}
          >
            {campo.texto}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ListaComparacion({ cambios }: { cambios: FilaDiff[] }) {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {cambios.map((fila) => {
        const badgeCfg = DIFF_BADGE[fila.estado];
        const tacharAntes =
          !fila.antesVacio && (fila.estado === "modificado" || fila.estado === "eliminado");

        return (
          <div key={fila.clave} className="flex flex-col gap-2.5 px-4 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0 text-xs font-semibold text-foreground wrap-anywhere">
                {fila.etiqueta}
              </span>
              <Badge variant={badgeCfg.variant} dot={badgeCfg.dot} className="shrink-0">
                {badgeCfg.label}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-stretch">
              <div
                className={cn(
                  "flex min-w-0 flex-col gap-0.5 rounded-lg border px-3 py-2",
                  fila.estado === "agregado" || fila.antesVacio
                    ? "border-border/80 bg-surface-subtle/50"
                    : "border-destructive/20 bg-destructive-soft/50",
                )}
              >
                <span className="text-[11px] font-medium text-muted-foreground">Antes</span>
                <span
                  className={cn(
                    "text-sm wrap-anywhere whitespace-pre-wrap tabular-nums",
                    fila.antesVacio
                      ? "italic text-muted-foreground"
                      : tacharAntes
                        ? "font-medium text-destructive line-through decoration-destructive/45"
                        : "font-medium text-foreground",
                  )}
                >
                  {fila.textoAntes}
                </span>
              </div>

              <div
                className="hidden items-center justify-center text-muted-foreground/70 sm:flex"
                aria-hidden="true"
              >
                <ArrowRight className="size-3.5 shrink-0" />
              </div>

              <div
                className={cn(
                  "flex min-w-0 flex-col gap-0.5 rounded-lg border px-3 py-2",
                  fila.estado === "eliminado"
                    ? "border-destructive/20 bg-destructive-soft/45"
                    : fila.despuesVacio
                      ? "border-border/80 bg-surface-subtle/50"
                      : "border-success/25 bg-success-soft/60",
                )}
              >
                <span className="text-[11px] font-medium text-muted-foreground">Después</span>
                <span
                  className={cn(
                    "text-sm wrap-anywhere whitespace-pre-wrap tabular-nums",
                    fila.despuesVacio
                      ? "italic text-muted-foreground"
                      : fila.estado === "eliminado"
                        ? "font-medium text-destructive"
                        : "font-semibold text-foreground",
                  )}
                >
                  {fila.textoDespues}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ListaSinCambios({ filas }: { filas: FilaDiff[] }) {
  return (
    <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface-subtle/25">
      {filas.map((fila) => (
        <div
          key={fila.clave}
          className="flex flex-col gap-0.5 px-4 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
        >
          <dt className="shrink-0 text-xs font-medium text-muted-foreground">{fila.etiqueta}</dt>
          <dd
            className={cn(
              "min-w-0 text-xs wrap-anywhere whitespace-pre-wrap tabular-nums sm:text-right",
              fila.despuesVacio ? "italic text-muted-foreground" : "font-medium text-foreground",
            )}
          >
            {fila.textoDespues}
          </dd>
        </div>
      ))}
    </dl>
  );
}
