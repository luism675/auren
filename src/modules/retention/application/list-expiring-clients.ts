import type { Actor } from "@/shared/application/actor";
import type { Paginacion } from "@/shared/application/pagination";
import type { FiltrosPorVencer, PorVencerResponse } from "../contracts";
import type { ClientePorVencerRepository } from "../domain/expiring-client-repository";
import { assertCanManageRetention } from "./get-retention-summary";

export class ListarClientesPorVencer {
  constructor(private readonly repo: ClientePorVencerRepository) {}

  async ejecutar(
    { pagina, porPagina, ...filtros }: FiltrosPorVencer & Paginacion,
    actor: Actor,
  ): Promise<PorVencerResponse> {
    assertCanManageRetention(actor);

    const { items, total } = await this.repo.listar(filtros, { pagina, porPagina });
    return { items: items.map((item) => item.toDto()), total, pagina, porPagina };
  }
}
