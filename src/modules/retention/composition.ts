import { SystemClock } from "@/shared/application/clock";
import { AtenderValoracion } from "./application/attend-rating";
import { obtenerResumenRetencion } from "./application/get-retention-summary";
import { ListarClientesPorVencer } from "./application/list-expiring-clients";
import { ListarValoraciones } from "./application/list-ratings";
import { ListarReferidos } from "./application/list-referrals";
import { ActualizarReferido } from "./application/update-referral";
import type { RetencionResumenDto } from "./contracts";
import {
  MockClientePorVencerRepository,
  MockReferidoRepository,
  MockValoracionRepository,
} from "./infrastructure/mock-retention-repository";

/** Puerto de solo lectura para consultar el resumen de retención desde otros slices. */
export interface RetencionResumenQuery {
  obtenerResumen(): Promise<RetencionResumenDto>;
}

/** Fábrica principal de casos de uso del slice retention. */
export function makeRetention() {
  const porVencerRepo = new MockClientePorVencerRepository();
  const valoracionesRepo = new MockValoracionRepository();
  const referidosRepo = new MockReferidoRepository();
  const clock = new SystemClock();

  return {
    listarPorVencer: new ListarClientesPorVencer(porVencerRepo, valoracionesRepo, referidosRepo),
    listarValoraciones: new ListarValoraciones(valoracionesRepo, porVencerRepo, referidosRepo),
    atenderValoracion: new AtenderValoracion(valoracionesRepo, clock),
    listarReferidos: new ListarReferidos(referidosRepo, porVencerRepo, valoracionesRepo),
    actualizarReferido: new ActualizarReferido(referidosRepo),
  };
}

/** Fábrica del puerto de consulta del resumen de retención para otros slices. */
export function makeRetencionResumenQuery(): RetencionResumenQuery {
  const porVencerRepo = new MockClientePorVencerRepository();
  const valoracionesRepo = new MockValoracionRepository();
  const referidosRepo = new MockReferidoRepository();

  return {
    obtenerResumen() {
      return obtenerResumenRetencion(porVencerRepo, valoracionesRepo, referidosRepo);
    },
  };
}
