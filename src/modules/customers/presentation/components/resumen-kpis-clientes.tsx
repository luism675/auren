"use client";

import type { ClientesListResponse } from "../../contracts";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { formatEntero } from "../lib/formato-clientes";

export function KpiCardsSkeleton() {
  return (
    <Card className="shrink-0 overflow-hidden">
      <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="flex flex-col gap-2 bg-card px-5 py-4">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-7 w-20" />
            <Skeleton className="h-3.5 w-40" />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function ResumenKpisClientes({
  resumen,
}: {
  resumen: ClientesListResponse["resumen"];
}) {
  const porcentajeEmpresas =
    resumen.total > 0
      ? Math.round((resumen.empresas / resumen.total) * 100)
      : 0;
  const porcentajeConsentimiento =
    resumen.total > 0
      ? Math.round((resumen.conConsentimiento / resumen.total) * 100)
      : 0;

  return (
    <Card className="shrink-0 overflow-hidden">
      <dl className="grid grid-cols-1 gap-px bg-border sm:grid-cols-3">
        <div className="flex flex-col gap-1 bg-card px-5 py-4">
          <dt className="text-xs font-medium text-muted-foreground">
            Total de clientes
          </dt>
          <dd className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatEntero(resumen.total)}
          </dd>
          <dd className="text-xs text-muted-foreground tabular-nums">
            {formatEntero(resumen.personas)}{" "}
            {resumen.personas === 1 ? "persona" : "personas"},{" "}
            {formatEntero(resumen.empresas)}{" "}
            {resumen.empresas === 1 ? "empresa" : "empresas"}
          </dd>
        </div>

        <div className="flex flex-col gap-1 bg-card px-5 py-4">
          <dt className="text-xs font-medium text-muted-foreground">
            Cuentas empresa
          </dt>
          <dd className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatEntero(resumen.empresas)}
          </dd>
          <dd className="text-xs text-muted-foreground tabular-nums">
            {porcentajeEmpresas}% del directorio activo
          </dd>
        </div>

        <div className="flex flex-col gap-1 bg-card px-5 py-4">
          <dt className="text-xs font-medium text-muted-foreground">
            Consentimiento Ley 1581
          </dt>
          <dd className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {formatEntero(resumen.conConsentimiento)}
          </dd>
          <dd className="text-xs text-muted-foreground tabular-nums">
            {porcentajeConsentimiento}% autorizado para contacto
          </dd>
        </div>
      </dl>
    </Card>
  );
}
