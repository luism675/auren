import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { PasswordHasher } from "@/shared/application/password-hasher";
import { ConflictError, ForbiddenError } from "@/shared/domain/errors";
import type { CrearUsuarioDto, UsuarioDto } from "../contracts";
import { Usuario } from "../domain/user";
import type { UsuarioRepository } from "../domain/user-repository";

export class CrearUsuario {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly hasher: PasswordHasher,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(dto: CrearUsuarioDto, actor: Actor): Promise<UsuarioDto> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede crear empleados");
    }

    const email = dto.email.trim().toLowerCase();
    if (await this.usuarios.buscarPorEmail(email)) {
      throw new ConflictError(`Ya existe un empleado con el correo "${email}"`);
    }

    const usuario = Usuario.crear({
      id: this.ids.nuevo(),
      nombre: dto.nombre,
      apellido: dto.apellido,
      email,
      telefono: dto.telefono,
      rol: dto.rol,
      passwordHash: await this.hasher.hashear(dto.password),
      createdAt: this.clock.ahora(),
    });

    await this.usuarios.guardar(usuario);
    return usuario.toDto();
  }
}
