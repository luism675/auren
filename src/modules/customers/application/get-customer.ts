import type { Actor } from "@/shared/application/actor";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { ClienteResumenDto } from "../contracts";
import type { ClienteRepository } from "../domain/customer-repository";

export class ObtenerCliente {
  constructor(private readonly repo: ClienteRepository) {}

  async ejecutar(id: string, actor: Actor): Promise<ClienteResumenDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar clientes");
    }

    const cliente = await this.repo.buscarPorId(id);
    if (!cliente) {
      throw new NotFoundError("No encontramos el cliente indicado");
    }

    return cliente.toDto();
  }
}
