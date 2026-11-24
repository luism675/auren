import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import type { EstadoOrden } from "../../contracts";

const ESTADO_CONFIG: Record<
  EstadoOrden,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  NUEVO: { label: "Nuevo", variant: "neutral" },
  PROGRAMADO: { label: "Programado", variant: "info" },
  EN_PROCESO: { label: "En proceso", variant: "warning" },
  FINALIZADO: { label: "Finalizado", variant: "success" },
  CANCELADO: { label: "Cancelado", variant: "destructive" },
  REPROGRAMADO: { label: "Reprogramado", variant: "reprogrammed" },
};

/** Etiqueta en español de un estado de orden, para textos y gráficos. */
export function etiquetaEstadoOrden(estado: EstadoOrden): string {
  return ESTADO_CONFIG[estado].label;
}

export function BadgeEstadoOrden({ estado }: { estado: EstadoOrden }) {
  const config = ESTADO_CONFIG[estado];
  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  );
}
