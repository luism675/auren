import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import type { EstadoOrden, OrdenListaDto } from "../../contracts";

const ESTADO_CONFIG: Record<
  EstadoOrden,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  POR_CONFIRMAR: { label: "Por confirmar", variant: "neutral" },
  CONFIRMADA: { label: "Confirmada", variant: "info" },
  EN_EJECUCION: { label: "En ejecución", variant: "warning" },
  COMPLETADA: { label: "Completada", variant: "success" },
  REPROGRAMADA: { label: "Reprogramada", variant: "reprogrammed" },
  CANCELADA: { label: "Cancelada", variant: "destructive" },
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

/** Marca las citas que pidió el cliente desde el portal; las del equipo no llevan etiqueta. */
export function BadgeSolicitadaPorCliente({ orden }: { orden: OrdenListaDto }) {
  if (!orden.solicitadaPorCliente) return null;
  return <Badge variant="info">Pedida por el cliente</Badge>;
}
