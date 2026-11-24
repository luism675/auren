import type { ReactNode } from "react";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

type Acento = "default" | "success" | "warning" | "info";

const ACENTO_CLASES: Record<Acento, string> = {
  default: "bg-surface-subtle text-muted-foreground",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  info: "bg-info-soft text-info",
};

export interface KpiCardProps {
  etiqueta: string;
  valor: string;
  detalle?: string;
  icono?: ReactNode;
  acento?: Acento;
}

export function KpiCard({ etiqueta, valor, detalle, icono, acento = "default" }: KpiCardProps) {
  return (
    <Card>
      <CardContent className="p-5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-xs font-medium text-muted-foreground">{etiqueta}</p>
          {icono ? (
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                ACENTO_CLASES[acento],
              )}
              aria-hidden="true"
            >
              {icono}
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground sm:text-[28px]">
          {valor}
        </p>
        {detalle ? (
          <p className="mt-1 text-xs tabular-nums text-muted-foreground">{detalle}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

export function KpisSkeleton({ cantidad = 4 }: { cantidad?: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: cantidad }, (_, idx) => (
        <Card key={idx}>
          <CardContent className="p-5 sm:p-5">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="mt-2.5 h-8 w-24" />
            <Skeleton className="mt-2 h-3 w-32" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
