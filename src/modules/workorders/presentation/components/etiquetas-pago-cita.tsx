import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import type { EstadoPagoOrden, MetodoPagoOrden } from "../../contracts";

const ESTADO_PAGO_CONFIG: Record<
  EstadoPagoOrden,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  PENDIENTE: { label: "Pendiente", variant: "warning" },
  PARCIAL: { label: "Pago parcial", variant: "reprogrammed" },
  PAGADO: { label: "Pagado", variant: "success" },
};

const METODO_PAGO_LABELS: Record<MetodoPagoOrden, string> = {
  EFECTIVO: "Efectivo",
  TRANSFERENCIA: "Transferencia",
  TARJETA: "Tarjeta",
  OTRO: "Otro",
};

export function etiquetaMetodoPagoOrden(metodo: MetodoPagoOrden | null): string {
  if (!metodo) return "Por definir";
  return METODO_PAGO_LABELS[metodo];
}

export function etiquetaEstadoPagoOrden(estado: EstadoPagoOrden): string {
  return ESTADO_PAGO_CONFIG[estado].label;
}

export function BadgeEstadoPagoOrden({ estado }: { estado: EstadoPagoOrden }) {
  const config = ESTADO_PAGO_CONFIG[estado];
  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  );
}
