import type { Actor } from "@/shared/application/actor";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { UsuarioDto } from "../contracts";
import type { UsuarioRepository } from "../domain/user-repository";

export class ObtenerUsuario {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async ejecutar(id: string, actor: Actor): Promise<UsuarioDto> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede consultar empleados");
    }

    const usuario = await this.usuarios.buscarPorId(id);
    if (!usuario) {
      throw new NotFoundError("No encontramos el empleado indicado");
    }

    return usuario.toDto();
  }
}
