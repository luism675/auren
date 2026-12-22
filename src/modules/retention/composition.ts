import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { AtenderValoracion } from "./application/attend-rating";
import { RegistrarValoracion, type RegistrarValoracionInput } from "./application/create-rating";
import { RegistrarReferido, type RegistrarReferidoInput } from "./application/create-referral";
import { ObtenerResumenRetencion } from "./application/get-retention-summary";
import { ListarClientesPorVencer } from "./application/list-expiring-clients";
import { ListarValoraciones } from "./application/list-ratings";
import { ListarReferidos } from "./application/list-referrals";
import { ActualizarReferido } from "./application/update-referral";
import type { ReferidoDto, RetencionResumenDto, ValoracionDto } from "./contracts";
import { PrismaClientePorVencerRepository } from "./infrastructure/prisma-expiring-client-repository";
import { PrismaValoracionRepository } from "./infrastructure/prisma-rating-repository";
import { PrismaReferidoRepository } from "./infrastructure/prisma-referral-repository";
import { PrismaRetencionResumenRepository } from "./infrastructure/prisma-retention-summary-repository";

export type { RegistrarReferidoInput, RegistrarValoracionInput };

/** Puerto de solo lectura para consultar el resumen de retención desde otros slices. */
export interface RetencionResumenQuery {
  obtenerResumen(): Promise<RetencionResumenDto>;
}

/** Puerto de escritura para registrar valoraciones y referidos desde otros slices. */
export interface RetencionComandos {
  registrarValoracion(input: RegistrarValoracionInput): Promise<ValoracionDto>;
  registrarReferido(input: RegistrarReferidoInput): Promise<ReferidoDto>;
}

/** Fábrica principal de casos de uso del slice retention. */
export function makeRetention() {
  const clock = new SystemClock();
  const valoracionesRepo = new PrismaValoracionRepository();
  const referidosRepo = new PrismaReferidoRepository();

  return {
    obtenerResumen: new ObtenerResumenRetencion(new PrismaRetencionResumenRepository(clock)),
    listarPorVencer: new ListarClientesPorVencer(new PrismaClientePorVencerRepository(clock)),
    listarValoraciones: new ListarValoraciones(valoracionesRepo),
    atenderValoracion: new AtenderValoracion(valoracionesRepo, clock),
    listarReferidos: new ListarReferidos(referidosRepo),
    actualizarReferido: new ActualizarReferido(referidosRepo),
  };
}

/** Fábrica del puerto de consulta del resumen de retención para otros slices. */
export function makeRetencionResumenQuery(): RetencionResumenQuery {
  const clock = new SystemClock();
  const repo = new PrismaRetencionResumenRepository(clock);

  return {
    obtenerResumen() {
      return repo.obtener();
    },
  };
}

/** Fábrica del puerto de comandos de retención para registrar valoraciones y referidos. */
export function makeRetencionComandos(): RetencionComandos {
  const valoracionesRepo = new PrismaValoracionRepository();
  const referidosRepo = new PrismaReferidoRepository();
  const ids = new UuidGenerator();
  const clock = new SystemClock();
  const registrarValoracion = new RegistrarValoracion(valoracionesRepo, ids, clock);
  const registrarReferido = new RegistrarReferido(referidosRepo, ids, clock);

  return {
    registrarValoracion(input) {
      return registrarValoracion.ejecutar(input);
    },
    registrarReferido(input) {
      return registrarReferido.ejecutar(input);
    },
  };
}
