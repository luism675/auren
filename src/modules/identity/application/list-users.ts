import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { FiltrosUsuarios, UsuarioDto } from "../contracts";
import type { UsuarioRepository } from "../domain/user-repository";

export class ListarUsuarios {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async ejecutar(filtros: FiltrosUsuarios, actor: Actor): Promise<UsuarioDto[]> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede ver el equipo");
    }

    const items = await this.usuarios.listar(filtros);
    return items.map((usuario) => usuario.toDto());
  }
}
