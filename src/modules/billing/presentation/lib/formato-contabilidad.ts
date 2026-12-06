import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";
import type { CajaResumenDto, EstadoCaja, MetodoPago } from "../../contracts";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";

const enteroFormatter = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 0,
});

export const METODOS_RESUMEN: readonly MetodoPago[] = [
  "EFECTIVO",
  "TRANSFERENCIA",
  "TARJETA",
  "OTRO",
];

export type FiltroEstadoCaja = EstadoCaja | "TODOS";

export const FILTROS_ESTADO_CAJA: ReadonlyArray<{
  value: FiltroEstadoCaja;
  label: string;
}> = [
  { value: "TODOS", label: "Todos" },
  { value: "PENDIENTE", label: "Por cobrar" },
  { value: "PARCIAL", label: "Parciales" },
  { value: "PAGADO", label: "En caja" },
  { value: "COTIZADO", label: "Solo cotizado" },
];

export function formatEntero(valor: number): string {
  return enteroFormatter.format(valor);
}

export function pluralizarContabilidad(
  cantidad: number,
  singular: string,
  plural: string,
): string {
  return `${formatEntero(cantidad)} ${cantidad === 1 ? singular : plural}`;
}

export function contarEstadoCaja(
  resumen: CajaResumenDto | undefined,
  estado: FiltroEstadoCaja,
): number | null {
  if (!resumen) return null;
  if (estado === "TODOS") {
    return (
      resumen.enCajaCount +
      resumen.parciales +
      resumen.porCobrarCount +
      resumen.soloCotizadoCount
    );
  }
  if (estado === "PAGADO") return resumen.enCajaCount;
  if (estado === "PARCIAL") return resumen.parciales;
  if (estado === "PENDIENTE") return resumen.porCobrarCount;
  return resumen.soloCotizadoCount;
}

export function mapearErrorApiCobros<T extends FieldValues>(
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
