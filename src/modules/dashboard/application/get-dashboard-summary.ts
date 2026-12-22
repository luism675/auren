import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { rangoDiaBogota } from "@/shared/domain/bogota-date";
import { ForbiddenError } from "@/shared/domain/errors";
import type { ResumenVista } from "../contracts";
import type {
  DashboardCobrosQuery,
  DashboardOrdenesQuery,
  DashboardRetencionQuery,
} from "../domain/dashboard-ports";
import { construirResumenDashboard } from "../domain/dashboard-summary";

/** Caso de uso para construir el resumen operativo y financiero del dashboard. */
export class ObtenerResumenDashboard {
  constructor(
    private readonly ordenesQuery: DashboardOrdenesQuery,
    private readonly cobrosQuery: DashboardCobrosQuery,
    private readonly retencionQuery: DashboardRetencionQuery,
    private readonly clock: Clock,
  ) {}

  async ejecutar(actor: Actor): Promise<ResumenVista> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar el resumen del panel");
    }

    const ahora = this.clock.ahora();
    const hoy = rangoDiaBogota(ahora);
    const [ordenes, cobros, retencion] = await Promise.all([
      this.ordenesQuery.obtenerEstadisticas(hoy),
      this.cobrosQuery.obtenerTotales(hoy),
      this.retencionQuery.obtenerResumen(),
    ]);

    return construirResumenDashboard({
      ordenes,
      cobros,
      retencion,
      ahora,
    });
  }
}
