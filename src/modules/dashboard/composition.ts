import { makeCobrosQuery } from "@/modules/billing";
import { makeRetencionResumenQuery } from "@/modules/retention";
import { makeOrdenesQuery } from "@/modules/workorders";
import { SystemClock } from "@/shared/application/clock";
import { ObtenerResumenDashboard } from "./application/get-dashboard-summary";

/** Fábrica principal de casos de uso del slice dashboard. */
export function makeDashboard() {
  return {
    obtenerResumen: new ObtenerResumenDashboard(
      makeOrdenesQuery(),
      makeCobrosQuery(),
      makeRetencionResumenQuery(),
      new SystemClock(),
    ),
  };
}
