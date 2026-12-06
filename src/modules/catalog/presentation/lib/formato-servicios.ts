import type { FieldPath, UseFormSetError } from "react-hook-form";
import type {
  FiltrosServicios,
  ServicioDto,
  ServicioFormInput,
} from "../../contracts";
import { ApiError } from "@/shared/presentation/api-client";
import { formatRangoM2 } from "@/shared/presentation/format";
import { toast } from "@/shared/presentation/ui/toast";

export type FiltroEstadoServicio = NonNullable<FiltrosServicios["estado"]>;

export const FILTROS_ESTADO_SERVICIO: ReadonlyArray<{
  value: FiltroEstadoServicio;
  label: string;
}> = [
  { value: "TODOS", label: "Todos" },
  { value: "ACTIVOS", label: "Activos" },
  { value: "INACTIVOS", label: "Inactivos" },
];

const enteroFormatter = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 0,
});

export function formatEntero(valor: number): string {
  return enteroFormatter.format(valor);
}

export function textoRefuerzo(dias: number | null): string {
  return dias !== null ? `Cada ${formatEntero(dias)} días` : "Sin frecuencia";
}

export function construirReglasOperativas(servicio: ServicioDto): string[] {
  const tarifaTexto = formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2);
  const tieneTarifa = servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null;

  return [
    tieneTarifa
      ? `Sugiere automáticamente una cotización entre ${tarifaTexto} según el área (m²) de la sede.`
      : "Sin tarifa base por m²; el valor se cotiza manualmente al agendar la orden.",
    servicio.frecuenciaRefuerzoDias !== null
      ? `Programa seguimiento de retención cada ${formatEntero(servicio.frecuenciaRefuerzoDias)} días después del servicio.`
      : "No genera recordatorios automáticos de renovación en retención.",
  ];
}

const CAMPOS_FORM = new Set([
  "nombre",
  "descripcion",
  "precioMinM2",
  "precioMaxM2",
  "frecuenciaRefuerzoDias",
]);

export function valoresServicioDefault(servicio?: ServicioDto | null): ServicioFormInput {
  return {
    nombre: servicio?.nombre ?? "",
    descripcion: servicio?.descripcion ?? "",
    precioMinM2: servicio?.precioMinM2 ?? null,
    precioMaxM2: servicio?.precioMaxM2 ?? null,
    frecuenciaRefuerzoDias: servicio?.frecuenciaRefuerzoDias ?? null,
  };
}

export function manejarErrorApiServicio(
  error: unknown,
  setError: UseFormSetError<ServicioFormInput>,
) {
  if (error instanceof ApiError) {
    for (const detail of error.details ?? []) {
      if (detail.path && CAMPOS_FORM.has(detail.path)) {
        setError(detail.path as FieldPath<ServicioFormInput>, { message: detail.message });
      }
    }
    toast.error(error.message);
    return;
  }
  toast.error("No pudimos guardar el servicio. Revisa tu conexión e intenta de nuevo.");
}
