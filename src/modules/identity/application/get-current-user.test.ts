import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { INACTIVIDAD_MAX_MS, Sesion } from "../domain/session";
import { Usuario } from "../domain/user";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { ObtenerUsuarioActual } from "./get-current-user";

const ahora = new Date("2026-11-20T15:00:00.000Z");
const clock: Clock = { ahora: () => ahora };
const tokenHasher: TokenHasher = { hashear: (t) => `sha:${t}` };

describe("ObtenerUsuarioActual", () => {
  it("retorna el usuario cuando la sesión está vigente y el usuario activo", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: null,
        rol: "ADMIN",
        passwordHash: "hash",
        createdAt: ahora,
      }),
    );
    await sesiones.guardar(
      Sesion.crear({
        id: "s-1",
        usuarioId: "u-1",
        tokenHash: "sha:tok-1",
        expiraEn: new Date("2026-11-21T15:00:00.000Z"),
      }),
    );

    const uc = new ObtenerUsuarioActual(usuarios, sesiones, tokenHasher, clock);
    const res = await uc.ejecutar("tok-1");
    expect(res?.usuario.id).toBe("u-1");
    expect(res ? "passwordHash" in res.usuario : false).toBe(false);
  });

  it("retorna null para token nulo, expirado, revocado o usuario inactivo", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();

    const user = Usuario.crear({
      id: "u-1",
      nombre: "Carolina",
      apellido: "Mejía",
      email: "carolina@auren.co",
      telefono: null,
      rol: "ADMIN",
      passwordHash: "hash",
      createdAt: ahora,
    });
    await usuarios.guardar(user);

    await sesiones.guardar(
      Sesion.crear({
        id: "s-exp",
        usuarioId: "u-1",
        tokenHash: "sha:exp",
        expiraEn: new Date("2026-11-19T15:00:00.000Z"),
      }),
    );

    const revocada = Sesion.crear({
      id: "s-rev",
      usuarioId: "u-1",
      tokenHash: "sha:rev",
      expiraEn: new Date("2026-11-25T15:00:00.000Z"),
    });
    revocada.revocar();
    await sesiones.guardar(revocada);

    const uc = new ObtenerUsuarioActual(usuarios, sesiones, tokenHasher, clock);
    expect(await uc.ejecutar(null)).toBeNull();
    expect(await uc.ejecutar("exp")).toBeNull();
    expect(await uc.ejecutar("rev")).toBeNull();

    await sesiones.guardar(
      Sesion.crear({
        id: "s-ok",
        usuarioId: "u-1",
        tokenHash: "sha:ok",
        expiraEn: new Date("2026-11-25T15:00:00.000Z"),
      }),
    );
    user.actualizar({ activo: false });
    await usuarios.guardar(user);
    expect(await uc.ejecutar("ok")).toBeNull();
  });

  it("retorna null cuando la sesión supera el tiempo máximo de inactividad", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: null,
        rol: "ADMIN",
        passwordHash: "hash",
        createdAt: ahora,
      }),
    );

    await sesiones.guardar(
      Sesion.crear({
        id: "s-inactiva",
        usuarioId: "u-1",
        tokenHash: "sha:inactiva",
        expiraEn: new Date("2026-11-21T15:00:00.000Z"),
        ultimaActividadEn: new Date(ahora.getTime() - INACTIVIDAD_MAX_MS - 1),
      }),
    );

    await sesiones.guardar(
      Sesion.crear({
        id: "s-limite",
        usuarioId: "u-1",
        tokenHash: "sha:limite",
        expiraEn: new Date("2026-11-21T15:00:00.000Z"),
        ultimaActividadEn: new Date(ahora.getTime() - INACTIVIDAD_MAX_MS),
      }),
    );

    const uc = new ObtenerUsuarioActual(usuarios, sesiones, tokenHasher, clock);
    expect(await uc.ejecutar("inactiva")).toBeNull();
    expect((await uc.ejecutar("limite"))?.usuario.id).toBe("u-1");
  });

  it("mantiene vigente una sesión móvil aunque supere 60 minutos de inactividad", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: null,
        rol: "TECNICO",
        passwordHash: "hash",
        createdAt: ahora,
      }),
    );

    await sesiones.guardar(
      Sesion.crear({
        id: "s-movil-offline",
        usuarioId: "u-1",
        tokenHash: "sha:movil-offline",
        expiraEn: new Date("2026-12-20T15:00:00.000Z"),
        ultimaActividadEn: new Date(ahora.getTime() - INACTIVIDAD_MAX_MS * 12),
        dispositivo: "App móvil Android",
      }),
    );

    const uc = new ObtenerUsuarioActual(usuarios, sesiones, tokenHasher, clock);
    expect((await uc.ejecutar("movil-offline"))?.usuario.id).toBe("u-1");
  });
});
