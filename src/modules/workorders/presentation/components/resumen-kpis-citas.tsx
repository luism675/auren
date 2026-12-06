"use client";

import type { OrdenesListResponse } from "../../contracts";
import { formatCop } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

export function CitasKpiSkeletons() {
  return (
    <Card className="shrink-0 overflow-hidden" aria-hidden="true">
      <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="flex flex-col gap-2 bg-card px-5 py-4">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-3.5 w-36" />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ResumenKpisCitas({
  resumen,
}: {
  resumen: OrdenesListResponse["resumen"];
}) {
  return (
    <Card className="shrink-0 overflow-hidden">
      <dl className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-1 bg-card px-5 py-4">
          <dt className="text-xs font-medium text-muted-foreground">
            Citas de hoy
          </dt>
          <dd className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {resumen.hoy}
          </dd>
          <dd className="text-xs text-muted-foreground tabular-nums">
            {resumen.porConfirmar}{" "}
            {resumen.porConfirmar === 1 ? "por confirmar" : "por confirmar"}
          </dd>
        </div>

        <div className="flex flex-col gap-1 bg-card px-5 py-4">
          <dt className="text-xs font-medium text-muted-foreground">
            Confirmadas
          </dt>
          <dd className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {resumen.confirmadas}
          </dd>
          <dd className="text-xs text-muted-foreground">
            Listas para atención en campo
          </dd>
        </div>

        <div className="flex flex-col gap-1 bg-card px-5 py-4">
          <dt className="text-xs font-medium text-muted-foreground">
            En ejecución
          </dt>
          <dd className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {resumen.enEjecucion}
          </dd>
          <dd className="text-xs text-muted-foreground">
            Técnicos en sitio ahora
          </dd>
        </div>

        <div className="flex flex-col gap-1 bg-card px-5 py-4">
          <dt className="text-xs font-medium text-muted-foreground">
            Valor cotizado
          </dt>
          <dd className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatCop(resumen.valorCotizadoTotal)}
          </dd>
          <dd className="text-xs text-muted-foreground">
            Total en resultados visibles
          </dd>
        </div>
      </dl>
    </Card>
  );
}
