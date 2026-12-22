import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { UbicacionesClientesDto } from "../contracts";
import type { ClienteRepository } from "../domain/customer-repository";

function porCantidadYNombre(
  a: { nombre: string; clientes: number },
  b: { nombre: string; clientes: number },
): number {
  return b.clientes - a.clientes || a.nombre.localeCompare(b.nombre, "es");
}

export class ListarUbicacionesClientes {
  constructor(private readonly repo: ClienteRepository) {}

  async ejecutar(actor: Actor): Promise<UbicacionesClientesDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar clientes");
    }

    const { municipios, barrios } = await this.repo.contarPorUbicacion();
    return {
      municipios: municipios.sort(porCantidadYNombre),
      barrios: barrios.sort(porCantidadYNombre),
    };
  }
}
