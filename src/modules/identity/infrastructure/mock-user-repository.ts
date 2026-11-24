import type { PasswordHasher } from "@/shared/application/password-hasher";
import { Usuario, type UsuarioSnapshot } from "../domain/user";
import type { CriteriosBusquedaUsuarios, UsuarioRepository } from "../domain/user-repository";
import { filtrarYOrdenarUsuarios } from "./user-filters";
import { PASSWORD_DEMO, SEED_USUARIOS } from "./user-seed";

interface RegistroUsuarioMemoria {
  dto: UsuarioSnapshot;
  passwordHash: string;
  deletedAt: string | null;
}

const globalStore = globalThis as unknown as {
  __aurenUsuariosRepo?: Map<string, RegistroUsuarioMemoria>;
  __aurenUsuariosSeedPromise?: Promise<void>;
};

async function asegurarSeed(hasher: PasswordHasher): Promise<Map<string, RegistroUsuarioMemoria>> {
  if (globalStore.__aurenUsuariosRepo) return globalStore.__aurenUsuariosRepo;

  globalStore.__aurenUsuariosSeedPromise ??= (async () => {
    const entradas = await Promise.all(
      SEED_USUARIOS.map(async (seed) => {
        const passwordHash = await hasher.hashear(PASSWORD_DEMO);
        return [seed.id, { dto: { ...seed }, passwordHash, deletedAt: null }] as const;
      }),
    );

    globalStore.__aurenUsuariosRepo = new Map(entradas);
  })();

  await globalStore.__aurenUsuariosSeedPromise;
  return globalStore.__aurenUsuariosRepo!;
}

/** Adaptador de demostración: mismo puerto que el repositorio de Prisma. */
export class MockUsuarioRepository implements UsuarioRepository {
  constructor(private readonly hasher: PasswordHasher) {}

  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const store = await asegurarSeed(this.hasher);
    const normalizado = email.trim().toLowerCase();
    const match = [...store.values()].find(
      (item) => item.deletedAt === null && item.dto.email === normalizado,
    );
    return match ? Usuario.restaurar({ ...match.dto }, match.passwordHash, match.deletedAt) : null;
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    const store = await asegurarSeed(this.hasher);
    const match = store.get(id);
    if (!match || match.deletedAt !== null) return null;
    return Usuario.restaurar({ ...match.dto }, match.passwordHash, match.deletedAt);
  }

  async listar(filtros: CriteriosBusquedaUsuarios = {}): Promise<Usuario[]> {
    const store = await asegurarSeed(this.hasher);
    const noEliminados = [...store.values()]
      .filter((item) => item.deletedAt === null)
      .map((item) => ({ ...item.dto }));
    const ordenados = filtrarYOrdenarUsuarios(noEliminados, filtros);

    return ordenados
      .map((dto) => store.get(dto.id))
      .filter(
        (item): item is RegistroUsuarioMemoria =>
          item !== undefined && item.deletedAt === null,
      )
      .map((item) => Usuario.restaurar({ ...item.dto }, item.passwordHash, item.deletedAt));
  }

  async guardar(usuario: Usuario): Promise<void> {
    const store = await asegurarSeed(this.hasher);
    store.set(usuario.id, {
      dto: usuario.toDto(),
      passwordHash: usuario.passwordHash,
      deletedAt: usuario.deletedAt,
    });
  }

  async eliminarFisicamente(id: string): Promise<void> {
    const store = await asegurarSeed(this.hasher);
    store.delete(id);
  }
}
