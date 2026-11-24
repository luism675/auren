import type { ServicioDestacado } from "../mock/resumen-demo";
import { formatCop } from "@/shared/presentation/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/presentation/ui/card";

export function ServiciosTop({ porServicio }: { porServicio: ServicioDestacado[] }) {
  const maximo = Math.max(1, ...porServicio.map((servicio) => servicio.valor));

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Servicios más vendidos</CardTitle>
        <p className="text-xs text-muted-foreground">
          Valor cotizado acumulado, sin órdenes canceladas
        </p>
      </CardHeader>
      <CardContent className="flex-1">
        {porServicio.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Aún no hay servicios cotizados.
          </p>
        ) : (
          <ul className="space-y-3">
            {porServicio.map((servicio) => {
              const ancho = Math.max(4, Math.round((servicio.valor / maximo) * 100));
              return (
                <li key={servicio.servicioId} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="min-w-0 truncate font-medium text-foreground">
                      {servicio.nombre}
                    </span>
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {servicio.ordenes} {servicio.ordenes === 1 ? "orden" : "órdenes"}
                      </span>
                      {` · ${formatCop(servicio.valor)}`}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      role="img"
                      aria-label={`${servicio.nombre}: ${servicio.ordenes} órdenes, ${formatCop(servicio.valor)}`}
                      className="h-full rounded-full bg-primary/85"
                      style={{ width: `${ancho}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
