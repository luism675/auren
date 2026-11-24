import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { SesionRepository } from "../domain/session-repository";
import type { UsuarioRepository } from "../domain/user-repository";

export class EliminarMiCuenta {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly sesiones: SesionRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(opciones: { permanente?: boolean }, actor: Actor): Promise<void> {
    const usuario = await this.usuarios.buscarPorId(actor.id);
    if (!usuario) {
      throw new NotFoundError("No encontramos tu cuenta de usuario");
    }

    if (usuario.rol === "ADMIN") {
      const adminsActivos = await this.usuarios.listar({ rol: "ADMIN", estado: "ACTIVOS" });
      if (adminsActivos.length <= 1) {
        throw new ValidationError(
          "No puedes eliminar la única cuenta de administrador activa de la empresa",
        );
      }
    }

    await this.sesiones.revocarPorUsuarioId(actor.id);

    if (opciones.permanente === true) {
      await this.usuarios.eliminarFisicamente(actor.id);
      return;
    }

    usuario.eliminar(this.clock.ahora());
    await this.usuarios.guardar(usuario);
  }
}
