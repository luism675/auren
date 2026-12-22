import { rangoDiaBogota } from "@/shared/domain/bogota-date";
import { buildCalendarDays } from "../components/calendario-grid";

/** Fechas que abarca la cuadrícula visible: `desde` incluido, `hasta` excluido, en ISO. */
export function rangoCalendario(
  vista: "semana" | "mes",
  fechaReferencia: Date,
): { desde: string; hasta: string } {
  const dias = buildCalendarDays(vista, fechaReferencia, "").desktopDays;
  const primero = dias[0]?.date ?? fechaReferencia;
  const ultimo = dias.at(-1)?.date ?? fechaReferencia;
  return {
    desde: rangoDiaBogota(primero).desde.toISOString(),
    hasta: rangoDiaBogota(ultimo).hasta.toISOString(),
  };
}
