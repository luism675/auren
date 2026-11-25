"use client";

import type { EstadoCaja, MetodoPago } from "../../contracts";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";

const ESTADO_CAJA_CONFIG: Record<
  EstadoCaja,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  PAGADO: { label: "En caja", variant: "success" },
  PARCIAL: { label: "Pago parcial", variant: "reprogrammed" },
  PENDIENTE: { label: "Por cobrar", variant: "warning" },
  COTIZADO: { label: "Solo cotizado", variant: "info" },
};

const METODO_PAGO_LABELS: Record<MetodoPago, string> = {
  EFECTIVO: "Efectivo",
  TRANSFERENCIA: "Transferencia",
  TARJETA: "Tarjeta",
  OTRO: "Otro",
};

export function BadgeEstadoCobro({ estado }: { estado: EstadoCaja }) {
  const config = ESTADO_CAJA_CONFIG[estado];
  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  );
}

export function etiquetaMetodoPago(metodo: MetodoPago | null): string {
  if (!metodo) return "Sin registrar";
  return METODO_PAGO_LABELS[metodo];
}
