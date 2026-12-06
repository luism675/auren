"use client";

import { Wrench } from "lucide-react";
import { formatCop } from "@/shared/presentation/format";
import { Card, CardContent, CardDescription, CardTitle } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { calcularPorcentaje, pluralizar } from "../lib/formato-resumen";
import { useResumenContext } from "./resumen-provider";
import { CardHeaderBar, CardTitleGroup } from "./ui-primitivos-dashboard";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./ui-empty-dashboard";

export function ServiciosTop() {
  const {
    state: {
      resumen: {
        total: { porServicio },
      },
    },
  } = useResumenContext();

  const maximo = Math.max(1, ...porServicio.map((servicio) => servicio.valor));

  return (
    <Card className="flex flex-col">
      <CardHeaderBar>
        <CardTitleGroup>
          <CardTitle>Servicios más vendidos</CardTitle>
          <CardDescription>
            Valor cotizado acumulado, sin órdenes canceladas
          </CardDescription>
        </CardTitleGroup>
      </CardHeaderBar>

      <CardContent className="flex flex-1 flex-col p-5 sm:p-6">
        {porServicio.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Wrench aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Aún no hay servicios cotizados</EmptyTitle>
              <EmptyDescription>
                Los servicios con mayor facturación acumulada aparecerán aquí.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ol className="flex flex-col gap-4">
            {porServicio.map((servicio, index) => {
              const ancho = Math.max(4, calcularPorcentaje(servicio.valor, maximo));
              return (
                <li key={servicio.servicioId} className="flex flex-col gap-1.5">
                  <div className="flex flex-col gap-0.5 text-xs sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className="w-4 shrink-0 font-medium tabular-nums text-muted-foreground">
                        {index + 1}.
                      </span>
                      <span className="truncate text-sm font-medium text-foreground">
                        {servicio.nombre}
                      </span>
                    </span>

                    <span className="flex shrink-0 items-baseline gap-2.5 pl-6 tabular-nums sm:pl-0">
                      <span className="text-muted-foreground">
                        {pluralizar(servicio.ordenes, "orden", "órdenes")}
                      </span>
                      <span className="font-semibold text-foreground">
                        {formatCop(servicio.valor)}
                      </span>
                    </span>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      role="img"
                      aria-label={`${servicio.nombre}: ${pluralizar(servicio.ordenes, "orden", "órdenes")}, ${formatCop(servicio.valor)}`}
                      className={cn(
                        "h-full rounded-full",
                        index === 0 ? "bg-primary" : "bg-primary/65",
                      )}
                      style={{ width: `${ancho}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
