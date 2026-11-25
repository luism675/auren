import type { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { Usuario, type RolUsuario, type UsuarioSnapshot } from "../domain/user";
import type { CriteriosBusquedaUsuarios, UsuarioRepository } from "../domain/user-repository";
import { filtrarYOrdenarUsuarios } from "./user-filters";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function esUuidValido(valor: string): boolean {
  return UUID_REGEX.test(valor);
}

interface FilaUsuarioPrisma {
  publicId: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string | null;
  rol: RolUsuario;
  activo: boolean;
  avatar: string | null;
  avatarFavoritos: unknown;
  passwordHash: string;
  createdAt: Date;
  deletedAt: Date | null;
}

function aSnapshot(fila: FilaUsuarioPrisma): UsuarioSnapshot {
  return {
    id: fila.publicId,
    nombre: fila.nombre,
    apellido: fila.apellido,
    email: fila.email,
    telefono: fila.telefono,
    rol: fila.rol,
    activo: fila.activo,
    avatar: fila.avatar ?? null,
    avatarFavoritos:
      (fila.avatarFavoritos as UsuarioSnapshot["avatarFavoritos"]) ?? null,
    createdAt: fila.createdAt.toISOString(),
  };
}

function aEntidad(fila: FilaUsuarioPrisma): Usuario {
  return Usuario.restaurar(
    aSnapshot(fila),
    fila.passwordHash,
    fila.deletedAt ? fila.deletedAt.toISOString() : null,
  );
}

/** Adaptador de persistencia de usuarios en PostgreSQL vía Prisma. */
export class PrismaUsuarioRepository implements UsuarioRepository {
  async buscarPorEmail(email: string): Promise<Usuario | null> {
    const normalizado = email.trim().toLowerCase();
    const fila = await prisma.usuario.findFirst({
      where: { email: normalizado, deletedAt: null },
    });
    return fila ? aEntidad(fila) : null;
  }

  async buscarPorEmailIncluyendoEliminados(email: string): Promise<Usuario | null> {
    const normalizado = email.trim().toLowerCase();
    const fila = await prisma.usuario.findFirst({
      where: { email: normalizado },
    });
    return fila ? aEntidad(fila) : null;
  }

  async buscarPorId(id: string): Promise<Usuario | null> {
    if (!esUuidValido(id)) return null;
    const fila = await prisma.usuario.findFirst({
      where: { publicId: id, deletedAt: null },
    });
    return fila ? aEntidad(fila) : null;
  }

  async listar(filtros: CriteriosBusquedaUsuarios = {}): Promise<Usuario[]> {
    const filas = await prisma.usuario.findMany({
      where: { deletedAt: null },
    });
    const porPublicId = new Map(filas.map((fila) => [fila.publicId, fila] as const));
    const ordenados = filtrarYOrdenarUsuarios(filas.map(aSnapshot), filtros);

    return ordenados
      .map((dto) => porPublicId.get(dto.id))
      .filter((fila): fila is (typeof filas)[number] => fila !== undefined)
      .map(aEntidad);
  }

  async guardar(usuario: Usuario): Promise<void> {
    const dto = usuario.toDto();
    const deletedAt = usuario.deletedAt ? new Date(usuario.deletedAt) : null;
    const datos = {
      nombre: dto.nombre,
      apellido: dto.apellido,
      email: dto.email,
      telefono: dto.telefono,
      rol: dto.rol,
      activo: dto.activo,
      avatar: dto.avatar ?? null,
      avatarFavoritos: dto.avatarFavoritos
        ? (dto.avatarFavoritos as unknown as Prisma.InputJsonValue)
        : undefined,
      passwordHash: usuario.passwordHash,
      deletedAt,
    };

    await prisma.usuario.upsert({
      where: { publicId: dto.id },
      create: {
        publicId: dto.id,
        ...datos,
        createdAt: new Date(dto.createdAt),
      },
      update: datos,
    });
  }

  async eliminarFisicamente(id: string): Promise<void> {
    if (!esUuidValido(id)) return;
    await prisma.usuario.deleteMany({
      where: { publicId: id },
    });
  }
}
