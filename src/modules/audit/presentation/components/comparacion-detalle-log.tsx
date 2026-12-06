"use client";

import { Badge } from "@/shared/presentation/ui/badge";
import { cn } from "@/shared/presentation/ui/utils";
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
        "grid grid-cols-1 gap-x-6 gap-y-3 border-t border-border pt-3 sm:grid-cols-2",
        variante === "eliminado" && "border-l-2 border-l-destructive/45 pl-3",
      )}
    >
      {campos.map((campo) => (
        <div key={campo.clave} className="flex min-w-0 flex-col gap-0.5">
          <dt className="text-xs font-medium text-muted-foreground wrap-anywhere">
            {campo.etiqueta}
          </dt>
          <dd
            className={cn(
              "text-sm whitespace-pre-wrap wrap-anywhere tabular-nums",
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
    <dl className="divide-y divide-border border-t border-border">
      {cambios.map((fila) => {
        const badgeCfg = DIFF_BADGE[fila.estado];
        const tacharAntes =
          !fila.antesVacio && (fila.estado === "modificado" || fila.estado === "eliminado");

        return (
          <div key={fila.clave} className="flex flex-col gap-2 py-3">
            <dt className="flex flex-wrap items-center justify-between gap-2">
              <span className="min-w-0 text-xs font-semibold text-foreground wrap-anywhere">
                {fila.etiqueta}
              </span>
              <Badge variant={badgeCfg.variant} dot={badgeCfg.dot} className="shrink-0">
                {badgeCfg.label}
              </Badge>
            </dt>

            <dd className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div
                className={cn(
                  "flex min-w-0 flex-col gap-0.5 border-l-2 pl-2.5",
                  fila.estado === "agregado" || fila.antesVacio
                    ? "border-border"
                    : "border-destructive/45",
                )}
              >
                <span className="text-[11px] font-medium text-muted-foreground">Antes</span>
                <span
                  className={cn(
                    "text-sm whitespace-pre-wrap wrap-anywhere tabular-nums",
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
                className={cn(
                  "flex min-w-0 flex-col gap-0.5 border-l-2 pl-2.5",
                  fila.estado === "eliminado"
                    ? "border-destructive/45"
                    : fila.despuesVacio
                      ? "border-border"
                      : "border-success/55",
                )}
              >
                <span className="text-[11px] font-medium text-muted-foreground">Después</span>
                <span
                  className={cn(
                    "text-sm whitespace-pre-wrap wrap-anywhere tabular-nums",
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
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function ListaSinCambios({ filas }: { filas: FilaDiff[] }) {
  return (
    <dl className="divide-y divide-border border-t border-border">
      {filas.map((fila) => (
        <div
          key={fila.clave}
          className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
        >
          <dt className="min-w-0 text-xs font-medium text-muted-foreground wrap-anywhere sm:shrink-0">
            {fila.etiqueta}
          </dt>
          <dd
            className={cn(
              "min-w-0 text-xs whitespace-pre-wrap wrap-anywhere tabular-nums sm:text-right",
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
