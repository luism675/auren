"use client";

import { Building2, ShieldCheck, Users, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

function KpiCard({
  label,
  valor,
  detalle,
  icon: Icon,
  delayMs = 0,
}: {
  label: string;
  valor: string | number;
  detalle: string;
  icon: LucideIcon;
  delayMs?: number;
}) {
  return (
    <Card
      className="transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0"
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      <CardContent className="p-5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
              {valor}
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">{detalle}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-primary">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiCardsSkeleton() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-3" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <Card key={index}>
          <CardContent className="p-5 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3.5 w-36" />
              </div>
              <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ResumenKpisClientes({
  total,
  personas,
  empresas,
  conConsentimiento,
}: {
  total: number;
  personas: number;
  empresas: number;
  conConsentimiento: number;
}) {
  const porcentajeConsentimiento = total > 0 ? Math.round((conConsentimiento / total) * 100) : 0;

  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-3">
      <KpiCard
        label="Total clientes"
        valor={total}
        detalle="Activos en el directorio"
        icon={Users}
        delayMs={0}
      />
      <KpiCard
        label="Personas / Empresas"
        valor={`${personas} / ${empresas}`}
        detalle={`${personas} personas · ${empresas} empresas`}
        icon={Building2}
        delayMs={35}
      />
      <KpiCard
        label="Con consentimiento Ley 1581"
        valor={conConsentimiento}
        detalle={
          total > 0 ? `${porcentajeConsentimiento}% del total autorizado` : "Sin registros aún"
        }
        icon={ShieldCheck}
        delayMs={70}
      />
    </div>
  );
}
