import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { ClienteRepository } from "../domain/customer-repository";

export class ArchivarCliente {
  constructor(
    private readonly repo: ClienteRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(id: string, actor: Actor): Promise<void> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para archivar clientes");
    }

    const cliente = await this.repo.buscarPorId(id);
    if (!cliente) {
      throw new NotFoundError("No encontramos el cliente indicado");
    }

    cliente.archivar(this.clock.ahora());
    await this.repo.guardar(cliente);
  }
}
