import type { Actor } from "@/shared/application/actor";
import type { PasswordHasher } from "@/shared/application/password-hasher";
import { NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { CambiarMiPasswordDto } from "../contracts";
import type { UsuarioRepository } from "../domain/user-repository";

export class CambiarMiPassword {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async ejecutar(dto: CambiarMiPasswordDto, actor: Actor): Promise<void> {
    const usuario = await this.usuarios.buscarPorId(actor.id);
    if (!usuario) {
      throw new NotFoundError("No encontramos tu cuenta de usuario");
    }

    const ok = await this.hasher.verificar(usuario.passwordHash, dto.passwordActual);
    if (!ok) {
      throw new ValidationError("La contraseña actual no es correcta");
    }

    const nuevoHash = await this.hasher.hashear(dto.passwordNueva);
    usuario.cambiarPassword(nuevoHash);
    await this.usuarios.guardar(usuario);
  }
}
