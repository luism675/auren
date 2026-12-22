import type { Actor } from "@/shared/application/actor";
import type { Paginacion } from "@/shared/application/pagination";
import type { FiltrosReferidos, ReferidosResponse } from "../contracts";
import type { ReferidoRepository } from "../domain/referral-repository";
import { assertCanManageRetention } from "./get-retention-summary";

export class ListarReferidos {
  constructor(private readonly repo: ReferidoRepository) {}

  async ejecutar(
    { pagina, porPagina, ...filtros }: FiltrosReferidos & Paginacion,
    actor: Actor,
  ): Promise<ReferidosResponse> {
    assertCanManageRetention(actor);

    const { items, total } = await this.repo.listar(filtros, { pagina, porPagina });
    return { items: items.map((item) => item.toDto()), total, pagina, porPagina };
  }
}
