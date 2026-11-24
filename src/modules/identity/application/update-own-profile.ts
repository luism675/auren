import type { Actor } from "@/shared/application/actor";
import { ConflictError, NotFoundError } from "@/shared/domain/errors";
import type { ActualizarMiPerfilDto, UsuarioDto } from "../contracts";
import type { UsuarioRepository } from "../domain/user-repository";

export class ActualizarMiPerfil {
  constructor(private readonly usuarios: UsuarioRepository) {}

  async ejecutar(dto: Partial<ActualizarMiPerfilDto>, actor: Actor): Promise<UsuarioDto> {
    const usuario = await this.usuarios.buscarPorId(actor.id);
    if (!usuario) {
      throw new NotFoundError("No encontramos tu cuenta de usuario");
    }

    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase();
      const existente = await this.usuarios.buscarPorEmail(email);
      if (existente && existente.id !== actor.id) {
        throw new ConflictError(`Ya existe otra cuenta con el correo "${email}"`);
      }
    }

    usuario.actualizar({
      nombre: dto.nombre,
      apellido: dto.apellido,
      email: dto.email,
      telefono: dto.telefono,
      avatar: dto.avatar,
      avatarFavoritos: dto.avatarFavoritos,
    });

    await this.usuarios.guardar(usuario);
    return usuario.toDto();
  }
}
