import type { Actor } from "@/shared/application/actor";
import type { FiltrosPorVencer, PorVencerResponse } from "../contracts";
import type { ClientePorVencerRepository } from "../domain/expiring-client-repository";
import type { ValoracionRepository } from "../domain/rating-repository";
import type { ReferidoRepository } from "../domain/referral-repository";
import { assertCanManageRetention, obtenerResumenRetencion } from "./get-retention-summary";

export class ListarClientesPorVencer {
  constructor(
    private readonly porVencerRepo: ClientePorVencerRepository,
    private readonly valoracionesRepo: ValoracionRepository,
    private readonly referidosRepo: ReferidoRepository,
  ) {}

  async ejecutar(filtros: FiltrosPorVencer, actor: Actor): Promise<PorVencerResponse> {
    assertCanManageRetention(actor);

    const [items, resumen] = await Promise.all([
      this.porVencerRepo.listar(filtros),
      obtenerResumenRetencion(this.porVencerRepo, this.valoracionesRepo, this.referidosRepo),
    ]);

    return {
      items: items.map((item) => item.toDto()),
      total: items.length,
      resumen,
    };
  }
}
