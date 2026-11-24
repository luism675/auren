import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { TecnicoResumenDto } from "../contracts";
import type { UsuarioRepository } from "../domain/user-repository";

/** Lista técnicos activos para asignar citas; accesible para administradores y asesores. */
export class ListarTecnicos {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async ejecutar(actor: Actor): Promise<TecnicoResumenDto[]> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar los técnicos disponibles");
    }

    const items = await this.usuarios.listar({ rol: "TECNICO", estado: "ACTIVOS" });
    return items.map((usuario) => {
      const dto = usuario.toDto();
      return {
        id: dto.id,
        nombre: dto.nombre,
        apellido: dto.apellido,
        telefono: dto.telefono,
      };
    });
  }
}
