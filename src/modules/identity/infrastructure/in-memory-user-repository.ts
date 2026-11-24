import { Usuario, type UsuarioSnapshot } from "../domain/user";
import type { CriteriosBusquedaUsuarios, UsuarioRepository } from "../domain/user-repository";
import { filtrarYOrdenarUsuarios } from "./user-filters";

interface RegistroUsuarioMemoria {
  dto: UsuarioSnapshot;
  passwordHash: string;
  deletedAt: string | null;
}

/** Solo para tests. Cumple el mismo contrato que el repositorio de demo y Prisma. */
export class InMemoryUsuarioRepository implements UsuarioRepository {
  private readonly items = new Map<string, RegistroUsuarioMemoria>();

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const normalizado = email.trim().toLowerCase();
    const match = [...this.items.values()].find(
      (item) => item.deletedAt === null && item.dto.email === normalizado,
    );
    return match ? Usuario.restaurar({ ...match.dto }, match.passwordHash, match.deletedAt) : null;
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const match = this.items.get(id);
    if (!match || match.deletedAt !== null) return null;
    return Usuario.restaurar({ ...match.dto }, match.passwordHash, match.deletedAt);
  }

  async listar(filtros: CriteriosBusquedaUsuarios = {}): Promise<Usuario[]> {
    const activosNoEliminados = [...this.items.values()]
      .filter((item) => item.deletedAt === null)
      .map((item) => ({ ...item.dto }));
    const ordenados = filtrarYOrdenarUsuarios(activosNoEliminados, filtros);

    return ordenados
      .map((dto) => this.items.get(dto.id))
      .filter(
        (item): item is RegistroUsuarioMemoria =>
          item !== undefined && item.deletedAt === null,
      )
      .map((item) => Usuario.restaurar({ ...item.dto }, item.passwordHash, item.deletedAt));
  }

  async guardar(usuario: Usuario): Promise<void> {
    this.items.set(usuario.id, {
      dto: usuario.toDto(),
      passwordHash: usuario.passwordHash,
      deletedAt: usuario.deletedAt,
    });
  }

  async eliminarFisicamente(id: string): Promise<void> {
    this.items.delete(id);
  }
}
