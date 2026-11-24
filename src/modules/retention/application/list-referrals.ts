import type { Actor } from "@/shared/application/actor";
import type { FiltrosReferidos, ReferidosResponse } from "../contracts";
import type { ClientePorVencerRepository } from "../domain/expiring-client-repository";
import type { ValoracionRepository } from "../domain/rating-repository";
import type { ReferidoRepository } from "../domain/referral-repository";
import { assertCanManageRetention, obtenerResumenRetencion } from "./get-retention-summary";

export class ListarReferidos {
  constructor(
    private readonly referidosRepo: ReferidoRepository,
    private readonly porVencerRepo: ClientePorVencerRepository,
    private readonly valoracionesRepo: ValoracionRepository,
  ) {}

  async ejecutar(filtros: FiltrosReferidos, actor: Actor): Promise<ReferidosResponse> {
    assertCanManageRetention(actor);

    const [items, resumen] = await Promise.all([
      this.referidosRepo.listar(filtros),
      obtenerResumenRetencion(this.porVencerRepo, this.valoracionesRepo, this.referidosRepo),
    ]);

    return {
      items: items.map((item) => item.toDto()),
      total: items.length,
      resumen,
    };
  }
}
