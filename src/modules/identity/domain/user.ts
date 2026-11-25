import { ValidationError } from "@/shared/domain/errors";

export type RolUsuario = "ADMIN" | "ASESOR" | "TECNICO";

export interface AvatarFavoritosSnapshot {
  iconos: { styleId: string; variacion: string }[];
  lotes: number[];
}

export interface UsuarioSnapshot {
  id: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: RolUsuario;
  activo: boolean;
  avatar?: string | null;
  avatarFavoritos?: AvatarFavoritosSnapshot | null;
  createdAt: string;
}

export interface DatosUsuario {
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: RolUsuario;
  avatar?: string | null;
  avatarFavoritos?: AvatarFavoritosSnapshot | null;
}

export type CambiosUsuario = Partial<DatosUsuario> & {
  activo?: boolean;
  avatar?: string | null;
  avatarFavoritos?: AvatarFavoritosSnapshot | null;
};

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizarTelefono(valor: string | null): string | null {
  if (!valor) return null;
  const digitos = valor.replace(/\D/g, "");
  return digitos.length > 0 ? digitos : null;
}

function validar(datos: DatosUsuario): DatosUsuario {
  const nombre = datos.nombre.trim();
  const apellido = datos.apellido.trim();
  const email = datos.email.trim().toLowerCase();
  const telefono = normalizarTelefono(datos.telefono);

  if (nombre.length < 2) throw new ValidationError("El nombre debe tener al menos 2 caracteres");
  if (apellido.length < 2) throw new ValidationError("El apellido debe tener al menos 2 caracteres");
  if (!EMAIL_VALIDO.test(email)) throw new ValidationError("El correo electrónico no es válido");
  if (telefono && telefono.length < 7) {
    throw new ValidationError("El teléfono debe tener al menos 7 dígitos");
  }

  return { nombre, apellido, email, telefono, rol: datos.rol };
}

/**
 * Entidad de usuario del equipo.
 * El hash de la contraseña queda encapsulado fuera de `toDto()`.
 */
export class Usuario {
  private constructor(
    private readonly props: UsuarioSnapshot,
    private _passwordHash: string,
    private _deletedAt: string | null = null,
  ) {}

  static crear(
    input: DatosUsuario & { id: string; passwordHash: string; createdAt: Date },
  ): Usuario {
    const datos = validar(input);
    return new Usuario(
      {
        id: input.id,
        ...datos,
        activo: true,
        avatar: input.avatar?.trim() || null,
        createdAt: input.createdAt.toISOString(),
      },
      input.passwordHash,
      null,
    );
  }

  /** Reconstruye desde el repositorio sin volver a validar. */
  static restaurar(
    props: UsuarioSnapshot,
    passwordHash: string,
    deletedAt: string | null = null,
  ): Usuario {
    return new Usuario({ ...props, avatar: props.avatar ?? null }, passwordHash, deletedAt);
  }

  get id(): string {
    return this.props.id;
  }

  get rol(): RolUsuario {
    return this.props.rol;
  }

  get email(): string {
    return this.props.email;
  }

  get passwordHash(): string {
    return this._passwordHash;
  }

  get deletedAt(): string | null {
    return this._deletedAt;
  }

  estaActivo(): boolean {
    return this.props.activo;
  }

  estaEliminado(): boolean {
    return this._deletedAt !== null;
  }

  eliminar(fecha: Date): void {
    this._deletedAt = fecha.toISOString();
    this.props.activo = false;
  }

  actualizar(cambios: CambiosUsuario): void {
    const siguientes = validar({
      nombre: cambios.nombre ?? this.props.nombre,
      apellido: cambios.apellido ?? this.props.apellido,
      email: cambios.email ?? this.props.email,
      telefono: cambios.telefono !== undefined ? cambios.telefono : this.props.telefono,
      rol: cambios.rol ?? this.props.rol,
    });

    Object.assign(this.props, siguientes);
    if (cambios.activo !== undefined) this.props.activo = cambios.activo;
    if (cambios.avatar !== undefined) {
      this.props.avatar = cambios.avatar?.trim() || null;
    }
    if (cambios.avatarFavoritos !== undefined) {
      this.props.avatarFavoritos = cambios.avatarFavoritos ?? null;
    }
  }

  cambiarPassword(hash: string): void {
    this._passwordHash = hash;
  }

  reactivar(): void {
    this._deletedAt = null;
    this.props.activo = true;
  }

  toDto(): UsuarioSnapshot {
    return { ...this.props };
  }
}
