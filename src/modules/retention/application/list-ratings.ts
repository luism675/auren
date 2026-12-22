import type { Actor } from "@/shared/application/actor";
import type { Paginacion } from "@/shared/application/pagination";
import type { FiltrosValoraciones, ValoracionesResponse } from "../contracts";
import type { ValoracionRepository } from "../domain/rating-repository";
import { assertCanManageRetention } from "./get-retention-summary";

export class ListarValoraciones {
  constructor(private readonly repo: ValoracionRepository) {}

  async ejecutar(
    { pagina, porPagina, ...filtros }: FiltrosValoraciones & Paginacion,
    actor: Actor,
  ): Promise<ValoracionesResponse> {
    assertCanManageRetention(actor);

    const { items, total } = await this.repo.listar(filtros, { pagina, porPagina });
    return { items: items.map((item) => item.toDto()), total, pagina, porPagina };
  }
}
