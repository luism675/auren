"use client";

import type { Rol, UsuarioDto } from "../../contracts";
import { formatEntero, pluralizarEmpleados } from "../lib/formato-empleado";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

function resumenPorRol(usuarios: UsuarioDto[], rol?: Rol) {
  const subset = rol ? usuarios.filter((u) => u.rol === rol) : usuarios;
  const activos = subset.filter((u) => u.activo).length;
  return {
    total: formatEntero(subset.length),
    detalle: `${pluralizarEmpleados(activos, "activo", "activos")}`,
  };
}

export function ResumenKpisEmpleados({ usuarios }: { usuarios: UsuarioDto[] }) {
  const totalEquipo = resumenPorRol(usuarios);
  const admins = resumenPorRol(usuarios, "ADMIN");
  const asesores = resumenPorRol(usuarios, "ASESOR");
  const operarios = resumenPorRol(usuarios, "TECNICO");

  const metricas = [
    { label: "Total equipo", ...totalEquipo },
    { label: "Administradores", ...admins },
    { label: "Asesores", ...asesores },
    { label: "Operarios en campo", ...operarios },
  ] as const;

  return (
    <Card className="shrink-0 overflow-hidden">
      <dl className="grid grid-cols-2 gap-px bg-border xl:grid-cols-4">
        {metricas.map(({ label, total, detalle }) => (
          <div key={label} className="min-w-0 bg-card px-4 py-3">
            <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
            <dd className="mt-1 flex flex-col gap-0.5">
              <span className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-2xl">
                {total}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">{detalle}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function KpiCardsEmpleadosSkeleton() {
  return (
    <Card className="shrink-0 overflow-hidden" aria-hidden="true">
      <div className="grid grid-cols-2 gap-px bg-border xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex flex-col gap-2 bg-card px-4 py-3">
            <Skeleton className="h-3.5 w-24" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-7 w-12" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
