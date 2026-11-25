import { etiquetaEstadoOrden } from "@/modules/workorders/ui";
import type { ConteoEstado } from "../mock/resumen-demo";
import { formatCop } from "@/shared/presentation/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";

const COLOR_ESTADO: Record<ConteoEstado["estado"], string> = {
  POR_CONFIRMAR: "bg-muted-foreground/50",
  CONFIRMADA: "bg-info",
  EN_EJECUCION: "bg-warning",
  COMPLETADA: "bg-success",
  CANCELADA: "bg-destructive",
  REPROGRAMADA: "bg-reprogrammed",
};

export function OrdenesPorEstado({
  porEstado,
  totalOrdenes,
}: {
  porEstado: ConteoEstado[];
  totalOrdenes: number;
}) {
  const visibles = porEstado.filter((conteo) => conteo.cantidad > 0);
  const maximo = Math.max(1, ...visibles.map((conteo) => conteo.cantidad));

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Órdenes por estado</CardTitle>
        <p className="text-xs text-muted-foreground tabular-nums">
          {totalOrdenes} {totalOrdenes === 1 ? "orden registrada" : "órdenes registradas"} en total
        </p>
      </CardHeader>
      <CardContent className="flex-1">
        {visibles.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Aún no hay órdenes registradas.
          </p>
        ) : (
          <ul className="space-y-3">
            {visibles.map((conteo) => {
              const etiqueta = etiquetaEstadoOrden(conteo.estado);
              const ancho = Math.max(4, Math.round((conteo.cantidad / maximo) * 100));
              return (
                <li key={conteo.estado} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-3 text-xs">
                    <span className="font-medium text-foreground">{etiqueta}</span>
                    <span className="tabular-nums text-muted-foreground">
                      <span className="font-semibold text-foreground">{conteo.cantidad}</span>
                      {conteo.valor > 0 ? ` · ${formatCop(conteo.valor)}` : ""}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface-subtle">
                    <div
                      role="img"
                      aria-label={`${etiqueta}: ${conteo.cantidad} de ${totalOrdenes} órdenes`}
                      className={cn("h-full rounded-full", COLOR_ESTADO[conteo.estado])}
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
