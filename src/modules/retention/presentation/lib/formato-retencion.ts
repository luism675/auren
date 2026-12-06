import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";
import type {
  EstadoReferido,
  FiltrosPorVencer,
  FiltrosValoraciones,
} from "../../contracts";
import { ApiError } from "@/shared/presentation/api-client";
import { whatsappUrl } from "@/shared/presentation/format";
import type { BadgeProps } from "@/shared/presentation/ui/badge";
import { toast } from "@/shared/presentation/ui/toast";

export type TabRetencion = "por-vencer" | "valoraciones" | "referidos";
export type VentanaPorVencer = NonNullable<FiltrosPorVencer["ventana"]>;
export type FiltroValoracion = NonNullable<FiltrosValoraciones["filtro"]>;
export type FiltroEstadoReferido = EstadoReferido | "TODOS";

const enteroFormatter = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 0,
});

const MENSAJE_REFUERZO_WA =
  "Hola, te recordamos que está próximo el refuerzo de tu servicio de control de plagas.";

export function formatEntero(valor: number): string {
  return enteroFormatter.format(valor);
}

export function pluralizarRetencion(
  cantidad: number,
  singular: string,
  plural: string,
): string {
  return `${formatEntero(cantidad)} ${cantidad === 1 ? singular : plural}`;
}

export function buildWhatsappRefuerzoUrl(telefono: string): string {
  const base = whatsappUrl(telefono);
  return base === "#" ? "#" : `${base}?text=${encodeURIComponent(MENSAJE_REFUERZO_WA)}`;
}

export function urgenciaPorVencerBadge(diasRestantes: number): {
  label: string;
  variant: NonNullable<BadgeProps["variant"]>;
} {
  if (diasRestantes < 0) {
    return {
      label: `Vencido hace ${formatEntero(Math.abs(diasRestantes))} d`,
      variant: "destructive",
    };
  }
  if (diasRestantes === 0) return { label: "Vence hoy", variant: "warning" };
  if (diasRestantes <= 7) {
    return { label: `En ${formatEntero(diasRestantes)} d`, variant: "warning" };
  }
  return { label: `En ${formatEntero(diasRestantes)} d`, variant: "info" };
}

export const TABS_RETENCION: ReadonlyArray<{ value: TabRetencion; label: string }> = [
  { value: "por-vencer", label: "Por vencer" },
  { value: "valoraciones", label: "Valoraciones" },
  { value: "referidos", label: "Referidos" },
];

export const VENTANAS_POR_VENCER: ReadonlyArray<{ value: VentanaPorVencer; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "VENCIDOS", label: "Vencidos" },
  { value: "7_DIAS", label: "Próximos 7 días" },
  { value: "30_DIAS", label: "Próximos 30 días" },
];

export const FILTROS_VALORACIONES: ReadonlyArray<{ value: FiltroValoracion; label: string }> = [
  { value: "TODAS", label: "Todas" },
  { value: "SIN_ATENDER", label: "Sin atender" },
  { value: "INCONFORMES", label: "Inconformes" },
  { value: "ATENDIDAS", label: "Atendidas" },
];

export const ESTADOS_REFERIDOS_FILTRO: ReadonlyArray<{
  value: FiltroEstadoReferido;
  label: string;
}> = [
  { value: "TODOS", label: "Todos" },
  { value: "PENDIENTE", label: "Pendiente" },
  { value: "CONTACTADO", label: "Contactado" },
  { value: "CONVERTIDO", label: "Convertido" },
  { value: "DESCARTADO", label: "Descartado" },
];

export const SEARCH_META_RETENCION: Record<
  TabRetencion,
  { label: string; placeholder: string }
> = {
  "por-vencer": {
    label: "Buscar clientes por vencer",
    placeholder: "Buscar por cliente, teléfono, municipio, servicio u #orden...",
  },
  valoraciones: {
    label: "Buscar valoraciones",
    placeholder: "Buscar por #orden, cliente, técnico, servicio o comentario...",
  },
  referidos: {
    label: "Buscar referidos",
    placeholder: "Buscar por referido, quien recomienda, código o teléfono...",
  },
};

export function mapearErrorApiRetencion<T extends FieldValues>(
  error: unknown,
  camposValidos: ReadonlySet<string>,
  setError: UseFormSetError<T>,
  fallbackMessage: string,
) {
  if (error instanceof ApiError) {
    for (const detail of error.details ?? []) {
      if (detail.path && camposValidos.has(detail.path)) {
        setError(detail.path as FieldPath<T>, { message: detail.message });
      }
    }
    toast.error(error.message);
    return;
  }
  toast.error(fallbackMessage);
}
