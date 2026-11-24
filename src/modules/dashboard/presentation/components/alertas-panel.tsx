import Link from "next/link";
import { AlertTriangle, CheckCircle2, ChevronRight, Info, Wallet } from "lucide-react";
import type { AlertaResumen } from "../mock/resumen-demo";
import { formatCop } from "@/shared/presentation/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";

const TONO_CLASES: Record<AlertaResumen["tono"], string> = {
  info: "bg-info-soft text-info",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-destructive-soft text-destructive",
};

function IconoAlerta({ alerta }: { alerta: AlertaResumen }) {
  const clase = cn(
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
    TONO_CLASES[alerta.tono],
  );

  if (alerta.id === "cobros") {
    return (
      <span className={clase} aria-hidden="true">
        <Wallet className="h-4 w-4" />
      </span>
    );
  }
  if (alerta.tono === "info") {
    return (
      <span className={clase} aria-hidden="true">
        <Info className="h-4 w-4" />
      </span>
    );
  }
  return (
    <span className={clase} aria-hidden="true">
      <AlertTriangle className="h-4 w-4" />
    </span>
  );
}

export function AlertasPanel({ alertas }: { alertas: AlertaResumen[] }) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle>Pendientes de atención</CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        {alertas.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
            <CheckCircle2 className="h-5 w-5 text-success" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-foreground">Todo al día</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              No hay cobros, valoraciones ni visitas pendientes por gestionar.
            </p>
          </div>
        ) : (
          <ul className="space-y-1">
            {alertas.map((alerta) => (
              <li key={alerta.id}>
                <Link
                  href={alerta.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-2 py-2.5",
                    "transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    "hover:bg-surface-subtle/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <IconoAlerta alerta={alerta} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {alerta.titulo}
                    </span>
                    <span className="block text-xs text-muted-foreground">{alerta.detalle}</span>
                    {alerta.monto !== null ? (
                      <span className="mt-0.5 block text-xs font-medium tabular-nums text-foreground">
                        {formatCop(alerta.monto)}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-muted-foreground">
                    <span className="tabular-nums">{alerta.cantidad}</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    <span className="sr-only">{alerta.accion}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
