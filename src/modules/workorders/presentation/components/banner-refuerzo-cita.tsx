"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import type { OrdenListaDto } from "../../contracts";

export interface BannerRefuerzoCitaProps {
  activo: boolean;
  cargando: boolean;
  error: boolean;
  ordenOrigen: OrdenListaDto | null;
  vinculada: boolean;
}

export function BannerRefuerzoCita({
  activo,
  cargando,
  error,
  ordenOrigen,
  vinculada,
}: BannerRefuerzoCitaProps) {
  if (!activo) return null;

  if (cargando) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-border bg-card p-4 shadow-card lg:col-span-2"
      >
        <div className="flex items-start gap-3">
          <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-56 max-w-full" />
            <Skeleton className="h-3.5 w-96 max-w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning-soft/60 px-4 py-3.5 text-sm text-foreground lg:col-span-2"
      >
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
        <div className="min-w-0 space-y-0.5">
          <p className="font-medium text-foreground">
            No pudimos cargar los datos de la cita origen
          </p>
          <p className="text-xs text-muted-foreground">
            La orden no existe o no está disponible. Puedes llenar los datos del refuerzo manualmente.
          </p>
        </div>
      </div>
    );
  }

  if (!ordenOrigen || !vinculada) return null;

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-info/25 bg-info-soft/70 px-4 py-3.5 text-sm text-foreground lg:col-span-2"
    >
      <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-info" aria-hidden="true" />
      <div className="min-w-0 space-y-0.5">
        <p className="font-medium text-foreground">
          Refuerzo de la cita{" "}
          <span className="font-mono font-semibold">#{ordenOrigen.numero}</span>
          {" · "}
          {ordenOrigen.cliente.nombre}
        </p>
        <p className="text-xs text-muted-foreground">
          Precargamos cliente, sede, servicio, valor y observaciones de la visita anterior. Solo falta definir la fecha de visita y el pago.
        </p>
      </div>
    </div>
  );
}
