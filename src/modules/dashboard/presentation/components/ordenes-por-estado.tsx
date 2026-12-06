"use client";

import { ClipboardList } from "lucide-react";
import { etiquetaEstadoOrden } from "@/modules/workorders/ui";
import type { ConteoEstado } from "../../contracts";
import { formatCop } from "@/shared/presentation/format";
import { Card, CardContent, CardDescription, CardTitle } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { calcularPorcentaje, formatEntero, pluralizar } from "../lib/formato-resumen";
import { useResumenContext } from "./resumen-provider";
import { CardHeaderBar, CardTitleGroup } from "./ui-primitivos-dashboard";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./ui-empty-dashboard";

const COLOR_ESTADO: Record<ConteoEstado["estado"], string> = {
  POR_CONFIRMAR: "bg-muted-foreground/55",
  CONFIRMADA: "bg-info",
  EN_EJECUCION: "bg-warning",
  COMPLETADA: "bg-success",
  CANCELADA: "bg-destructive",
  REPROGRAMADA: "bg-reprogrammed",
};

export function OrdenesPorEstado() {
  const {
    state: {
      resumen: {
        total: { porEstado, ordenes: totalOrdenes },
      },
    },
  } = useResumenContext();

  const visibles = porEstado.filter((conteo) => conteo.cantidad > 0);

  return (
    <Card className="flex flex-col">
      <CardHeaderBar>
        <CardTitleGroup>
          <CardTitle>Órdenes por estado</CardTitle>
          <CardDescription className="tabular-nums">
            {`${pluralizar(totalOrdenes, "orden registrada", "órdenes registradas")} en total`}
          </CardDescription>
        </CardTitleGroup>
      </CardHeaderBar>

      <CardContent className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
        {visibles.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ClipboardList aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Aún no hay órdenes registradas</EmptyTitle>
              <EmptyDescription>
                Cuando registres citas o servicios, verás aquí cómo se distribuye la operación.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <div
              role="img"
              aria-label={`Distribución de ${pluralizar(totalOrdenes, "orden", "órdenes")} por estado`}
              className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-surface-subtle"
            >
              {visibles.map((conteo) => {
                const porcentaje = (conteo.cantidad / Math.max(1, totalOrdenes)) * 100;
                return (
                  <div
                    key={conteo.estado}
                    className={cn("h-full min-w-1", COLOR_ESTADO[conteo.estado])}
                    style={{ width: `${porcentaje}%` }}
                  />
                );
              })}
            </div>

            <dl className="flex flex-col divide-y divide-border">
              {visibles.map((conteo) => {
                const etiqueta = etiquetaEstadoOrden(conteo.estado);
                const pct = calcularPorcentaje(conteo.cantidad, totalOrdenes);
                return (
                  <div
                    key={conteo.estado}
                    className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                  >
                    <dt className="flex min-w-0 items-center gap-2.5 text-sm">
                      <span
                        className={cn(
                          "size-2 shrink-0 rounded-full",
                          COLOR_ESTADO[conteo.estado],
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium text-foreground">
                        {etiqueta}
                      </span>
                      <span className="text-xs tabular-nums text-muted-foreground">
                        {pct}%
                      </span>
                    </dt>

                    <dd className="flex shrink-0 items-baseline gap-3 text-right tabular-nums">
                      <span className="text-sm font-semibold text-foreground">
                        {formatEntero(conteo.cantidad)}
                      </span>
                      {conteo.valor > 0 ? (
                        <span className="min-w-20 text-xs text-muted-foreground">
                          {formatCop(conteo.valor)}
                        </span>
                      ) : null}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </>
        )}
      </CardContent>
    </Card>
  );
}
