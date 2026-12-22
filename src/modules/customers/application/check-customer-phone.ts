import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { TelefonoDuplicadoDto } from "../contracts";
import type { ClienteRepository } from "../domain/customer-repository";

/** Indica si otro cliente activo ya usa el teléfono, para avisar en los formularios. */
export class VerificarTelefonoCliente {
  constructor(private readonly repo: ClienteRepository) {}

  async ejecutar(
    telefono: string,
    excluirId: string | undefined,
    actor: Actor,
  ): Promise<TelefonoDuplicadoDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar clientes");
    }
    return { duplicado: await this.repo.existePorTelefono(telefono, excluirId) };
  }
}
