import type { Actor } from "@/shared/application/actor";
import type { FiltrosValoraciones, ValoracionesResponse } from "../contracts";
import type { ClientePorVencerRepository } from "../domain/expiring-client-repository";
import type { ValoracionRepository } from "../domain/rating-repository";
import type { ReferidoRepository } from "../domain/referral-repository";
import { assertCanManageRetention, obtenerResumenRetencion } from "./get-retention-summary";

export class ListarValoraciones {
  constructor(
    private readonly valoracionesRepo: ValoracionRepository,
    private readonly porVencerRepo: ClientePorVencerRepository,
    private readonly referidosRepo: ReferidoRepository,
  ) {}

  async ejecutar(filtros: FiltrosValoraciones, actor: Actor): Promise<ValoracionesResponse> {
    assertCanManageRetention(actor);

    const [items, resumen] = await Promise.all([
      this.valoracionesRepo.listar(filtros),
      obtenerResumenRetencion(this.porVencerRepo, this.valoracionesRepo, this.referidosRepo),
    ]);

    return {
      items: items.map((item) => item.toDto()),
      total: items.length,
      resumen,
    };
  }
}
