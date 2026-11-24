import type { Actor } from "@/shared/application/actor";
import type { PasswordHasher } from "@/shared/application/password-hasher";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/shared/domain/errors";
import type { ActualizarUsuarioDto, UsuarioDto } from "../contracts";
import type { SesionRepository } from "../domain/session-repository";
import type { UsuarioRepository } from "../domain/user-repository";

export class ActualizarUsuario {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly sesiones: SesionRepository,
    private readonly hasher: PasswordHasher,
  ) {}

  async ejecutar(
    id: string,
    dto: Partial<ActualizarUsuarioDto>,
    actor: Actor,
  ): Promise<UsuarioDto> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede editar empleados");
    }

    if (actor.id === id) {
      if (dto.activo === false) {
        throw new ValidationError("No puedes desactivar tu propia cuenta mientras estás conectado");
      }
      if (dto.rol !== undefined && dto.rol !== "ADMIN") {
        throw new ValidationError("No puedes cambiar tu propio rol de administrador");
      }
    }

    const usuario = await this.usuarios.buscarPorId(id);
    if (!usuario) throw new NotFoundError("No encontramos el empleado indicado");

    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase();
      const existente = await this.usuarios.buscarPorEmail(email);
      if (existente && existente.id !== id) {
        throw new ConflictError(`Ya existe otro empleado con el correo "${email}"`);
      }
    }

    usuario.actualizar({
      nombre: dto.nombre,
      apellido: dto.apellido,
      email: dto.email,
      telefono: dto.telefono,
      rol: dto.rol,
      activo: dto.activo,
    });

    if (dto.password) {
      usuario.cambiarPassword(await this.hasher.hashear(dto.password));
    }

    await this.usuarios.guardar(usuario);

    if (dto.activo === false) {
      await this.sesiones.revocarPorUsuarioId(id);
    }

    return usuario.toDto();
  }
}
