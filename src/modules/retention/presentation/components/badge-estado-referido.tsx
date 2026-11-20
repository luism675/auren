"use client";

import type { EstadoReferido } from "../../contracts";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";

const ESTADO_REFERIDO_CONFIG: Record<
  EstadoReferido,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  PENDIENTE: { label: "Pendiente", variant: "warning" },
  CONTACTADO: { label: "Contactado", variant: "info" },
  CONVERTIDO: { label: "Convertido", variant: "success" },
  DESCARTADO: { label: "Descartado", variant: "neutral" },
};

export function etiquetaEstadoReferido(estado: EstadoReferido): string {
  return ESTADO_REFERIDO_CONFIG[estado].label;
}

export function BadgeEstadoReferido({ estado }: { estado: EstadoReferido }) {
  const config = ESTADO_REFERIDO_CONFIG[estado];
  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  );
}
