import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ForbiddenError } from "@/shared/domain/errors";
import type { ClienteResumenDto, CrearClienteDto } from "../contracts";
import { Cliente } from "../domain/customer";
import type { ClienteRepository } from "../domain/customer-repository";
import type { CodigoReferidoGenerator } from "../domain/referral-code-generator";

export class CrearCliente {
  constructor(
    private readonly repo: ClienteRepository,
    private readonly codigos: CodigoReferidoGenerator,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(dto: CrearClienteDto, actor: Actor): Promise<ClienteResumenDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para crear clientes");
    }

    const existentes = new Set((await this.repo.listarTodos()).map((c) => c.codigoReferido));
    const codigoReferido = this.codigos.generar(dto.nombre, existentes);

    const cliente = Cliente.crear({
      id: this.ids.nuevo(),
      tipo: dto.tipo,
      nombre: dto.nombre,
      apellido: dto.apellido,
      razonSocial: dto.razonSocial,
      documento: dto.documento,
      telefono: dto.telefono,
      correo: dto.correo,
      codigoReferido,
      aceptaContacto: dto.aceptaContacto,
      notas: dto.notas,
      ahora: this.clock.ahora(),
      sedeInicial: {
        id: this.ids.nuevo(),
        ...dto.sedeInicial,
      },
    });

    await this.repo.guardar(cliente);
    return cliente.toDto();
  }
}
