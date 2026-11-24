import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { SesionRepository } from "../domain/session-repository";
import type { UsuarioRepository } from "../domain/user-repository";

export class EliminarUsuario {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly sesiones: SesionRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(
    id: string,
    opciones: { permanente?: boolean },
    actor: Actor,
  ): Promise<void> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede eliminar empleados");
    }

    if (actor.id === id) {
      throw new ValidationError("No puedes eliminar tu propia cuenta mientras estás conectado");
    }

    const usuario = await this.usuarios.buscarPorId(id);
    if (!usuario) {
      throw new NotFoundError("No encontramos el empleado indicado");
    }

    await this.sesiones.revocarPorUsuarioId(id);

    if (opciones.permanente === true) {
      await this.usuarios.eliminarFisicamente(id);
      return;
    }

    usuario.eliminar(this.clock.ahora());
    await this.usuarios.guardar(usuario);
  }
}
