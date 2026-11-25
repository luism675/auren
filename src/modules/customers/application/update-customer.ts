import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { ActualizarClienteDto, ClienteResumenDto } from "../contracts";
import type { ClienteRepository } from "../domain/customer-repository";

export class ActualizarCliente {
  constructor(
    private readonly repo: ClienteRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(id: string, dto: ActualizarClienteDto, actor: Actor): Promise<ClienteResumenDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para editar clientes");
    }

    const cliente = await this.repo.buscarPorId(id);
    if (!cliente) {
      throw new NotFoundError("No encontramos el cliente indicado");
    }

    const { sedes, ...datos } = dto;
    cliente.actualizarDatos(datos, this.clock.ahora());
    cliente.sincronizarSedes(sedes, () => this.ids.nuevo());

    await this.repo.guardar(cliente);
    return cliente.toDto();
  }
}
