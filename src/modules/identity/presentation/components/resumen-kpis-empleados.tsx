"use client";

import { ShieldCheck, UserCog, Users, Wrench, type LucideIcon } from "lucide-react";
import type { Rol, UsuarioDto } from "../../contracts";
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
  valor: number;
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
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-primary">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiCardsEmpleadosSkeleton() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <Card key={index}>
          <CardContent className="p-5 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="size-9 shrink-0 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function resumenPorRol(usuarios: UsuarioDto[], rol?: Rol) {
  const subset = rol ? usuarios.filter((u) => u.rol === rol) : usuarios;
  const activos = subset.filter((u) => u.activo).length;
  return {
    total: subset.length,
    detalle: `${activos} ${activos === 1 ? "activo" : "activos"}`,
  };
}

export function ResumenKpisEmpleados({ usuarios }: { usuarios: UsuarioDto[] }) {
  const totalEquipo = resumenPorRol(usuarios);
  const admins = resumenPorRol(usuarios, "ADMIN");
  const asesores = resumenPorRol(usuarios, "ASESOR");
  const operarios = resumenPorRol(usuarios, "TECNICO");

  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Total equipo"
        valor={totalEquipo.total}
        detalle={totalEquipo.detalle}
        icon={Users}
        delayMs={0}
      />
      <KpiCard
        label="Administradores"
        valor={admins.total}
        detalle={admins.detalle}
        icon={ShieldCheck}
        delayMs={35}
      />
      <KpiCard
        label="Asesores"
        valor={asesores.total}
        detalle={asesores.detalle}
        icon={UserCog}
        delayMs={70}
      />
      <KpiCard
        label="Operarios"
        valor={operarios.total}
        detalle={operarios.detalle}
        icon={Wrench}
        delayMs={105}
      />
    </div>
  );
}
