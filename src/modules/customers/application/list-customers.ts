import type { Actor } from "@/shared/application/actor";
import { aRango, type Paginacion } from "@/shared/application/pagination";
import { ForbiddenError } from "@/shared/domain/errors";
import type { ClientesListResponse, FiltrosClientes } from "../contracts";
import type { ClienteRepository } from "../domain/customer-repository";

export class ListarClientes {
  constructor(private readonly repo: ClienteRepository) {}

  async ejecutar(
    filtros: FiltrosClientes,
    paginacion: Paginacion,
    actor: Actor,
  ): Promise<ClientesListResponse> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar clientes");
    }

    const criterio = {
      texto: filtros.q ?? "",
      tipo: filtros.tipo && filtros.tipo !== "TODOS" ? filtros.tipo : null,
      soloConsentimiento: filtros.consentimiento === "SI",
      municipio: filtros.municipio ?? "",
      barrio: filtros.barrio ?? "",
    };
    const [{ clientes, total }, resumen] = await Promise.all([
      this.repo.listarPagina(criterio, aRango(paginacion)),
      this.repo.resumir(),
    ]);

    return { items: clientes.map((c) => c.toDto()), total, resumen, ...paginacion };
  }
}
