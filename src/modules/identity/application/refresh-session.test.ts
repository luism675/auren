import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { UnauthorizedError } from "@/shared/domain/errors";
import {
  DURACION_SESION_MOVIL_MS,
  DURACION_SESION_MS,
  INACTIVIDAD_MAX_MS,
  PREFIJO_DISPOSITIVO_MOVIL,
  Sesion,
  VENTANA_GRACIA_REFRESH_MOVIL_MS,
} from "../domain/session";
import { Usuario } from "../domain/user";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { InMemoryTokenGenerator } from "../infrastructure/in-memory-token-generator";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { RefrescarSesion } from "./refresh-session";

const ahora = new Date("2026-11-20T15:00:00.000Z");
const clock: Clock = { ahora: () => ahora };
const tokenHasher: TokenHasher = { hashear: (t) => `sha:${t}` };

function makeIds(): IdGenerator {
  let seq = 0;
  return { nuevo: () => `s-nuevo-${++seq}` };
}

function crearUsuario(activo = true) {
  const usuario = Usuario.crear({
    id: "u-1",
    nombre: "Carolina",
    apellido: "Mejía",
    email: "carolina@auren.co",
    telefono: null,
    rol: "ADMIN",
    passwordHash: "hash",
    createdAt: ahora,
  });
  if (!activo) usuario.actualizar({ activo: false });
  return usuario;
}

describe("RefrescarSesion", () => {
  it("rota el token, crea sesión nueva de 8 horas y revoca la anterior", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    await usuarios.guardar(crearUsuario(true));

    await sesiones.guardar(
      Sesion.crear({
        id: "s-1",
        usuarioId: "u-1",
        tokenHash: "sha:tok-viejo",
        expiraEn: new Date(ahora.getTime() + 60 * 60 * 1000),
        ultimaActividadEn: new Date(ahora.getTime() - 10 * 60 * 1000),
      }),
    );

    const uc = new RefrescarSesion(
      usuarios,
      sesiones,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    const res = await uc.ejecutar("tok-viejo", {
      ip: "190.24.10.5",
      dispositivo: "Safari en iPhone",
    });
    expect(res.usuario.id).toBe("u-1");
    expect(res.token).toBe("token-test-1");
    expect(res.expiraEn.getTime()).toBe(ahora.getTime() + DURACION_SESION_MS);

    const vieja = await sesiones.buscarPorTokenHash("sha:tok-viejo");
    expect(vieja?.revocada).toBe(true);
    expect(vieja?.cerradaEn?.getTime()).toBe(ahora.getTime());

    const nueva = await sesiones.buscarPorTokenHash("sha:token-test-1");
    expect(nueva?.revocada).toBe(false);
    expect(nueva?.ultimaActividadEn.getTime()).toBe(ahora.getTime());
    expect(nueva?.ip).toBe("190.24.10.5");
    expect(nueva?.dispositivo).toBe("Safari en iPhone");
    expect(nueva?.cerradaEn).toBeNull();
  });

  it("rechaza token nulo o inexistente", async () => {
    const uc = new RefrescarSesion(
      new InMemoryUsuarioRepository(),
      new InMemorySesionRepository(),
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    await expect(uc.ejecutar(null)).rejects.toThrow(UnauthorizedError);
    await expect(uc.ejecutar("desconocido")).rejects.toThrow(UnauthorizedError);
  });

  it("rechaza sesión revocada, expirada o inactiva", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    await usuarios.guardar(crearUsuario(true));

    const revocada = Sesion.crear({
      id: "s-rev",
      usuarioId: "u-1",
      tokenHash: "sha:rev",
      expiraEn: new Date(ahora.getTime() + 60 * 60 * 1000),
      ultimaActividadEn: ahora,
    });
    revocada.revocar();
    await sesiones.guardar(revocada);

    await sesiones.guardar(
      Sesion.crear({
        id: "s-exp",
        usuarioId: "u-1",
        tokenHash: "sha:exp",
        expiraEn: new Date(ahora.getTime() - 1000),
        ultimaActividadEn: ahora,
      }),
    );

    await sesiones.guardar(
      Sesion.crear({
        id: "s-ina",
        usuarioId: "u-1",
        tokenHash: "sha:ina",
        expiraEn: new Date(ahora.getTime() + 60 * 60 * 1000),
        ultimaActividadEn: new Date(ahora.getTime() - INACTIVIDAD_MAX_MS - 1),
      }),
    );

    const uc = new RefrescarSesion(
      usuarios,
      sesiones,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    await expect(uc.ejecutar("rev")).rejects.toThrow(UnauthorizedError);
    await expect(uc.ejecutar("exp")).rejects.toThrow(UnauthorizedError);
    await expect(uc.ejecutar("ina")).rejects.toThrow(UnauthorizedError);
  });

  it("rechaza usuarios inactivos", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    await usuarios.guardar(crearUsuario(false));

    await sesiones.guardar(
      Sesion.crear({
        id: "s-1",
        usuarioId: "u-1",
        tokenHash: "sha:tok-1",
        expiraEn: new Date(ahora.getTime() + 60 * 60 * 1000),
        ultimaActividadEn: ahora,
      }),
    );

    const uc = new RefrescarSesion(
      usuarios,
      sesiones,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    await expect(uc.ejecutar("tok-1")).rejects.toThrow(UnauthorizedError);
  });

  it("mantiene vigente y renueva sesión móvil con más de 60 minutos de inactividad", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    await usuarios.guardar(crearUsuario(true));

    const sesionMovil = Sesion.crear({
      id: "s-movil-1",
      usuarioId: "u-1",
      tokenHash: "sha:tok-movil",
      expiraEn: new Date(ahora.getTime() + 10 * 24 * 60 * 60 * 1000),
      ultimaActividadEn: new Date(ahora.getTime() - INACTIVIDAD_MAX_MS * 10),
      dispositivo: "App móvil Android",
    });
    expect(sesionMovil.esSesionMovil()).toBe(true);
    expect(sesionMovil.estaVigente(ahora)).toBe(true);
    await sesiones.guardar(sesionMovil);

    const uc = new RefrescarSesion(
      usuarios,
      sesiones,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    const res = await uc.ejecutar("tok-movil", {
      ip: "190.24.10.9",
      dispositivo: "App móvil Android",
      esMovil: true,
    });
    expect(res.token).toBe("token-test-1");
    expect(res.expiraEn.getTime()).toBe(ahora.getTime() + DURACION_SESION_MOVIL_MS);

    const vieja = await sesiones.buscarPorTokenHash("sha:tok-movil");
    expect(vieja?.revocada).toBe(true);
    const nueva = await sesiones.buscarPorTokenHash("sha:token-test-1");
    expect(nueva?.esSesionMovil()).toBe(true);
    expect(nueva?.dispositivo).toBe("App móvil Android");
    expect(nueva?.expiraEn.getTime()).toBe(ahora.getTime() + DURACION_SESION_MOVIL_MS);
  });

  it("permite renovar sesión móvil vencida dentro de la ventana de gracia de 7 días", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    await usuarios.guardar(crearUsuario(true));

    const enGracia = Sesion.crear({
      id: "s-gracia",
      usuarioId: "u-1",
      tokenHash: "sha:tok-gracia",
      expiraEn: new Date(ahora.getTime() - 3 * 24 * 60 * 60 * 1000),
      ultimaActividadEn: new Date(ahora.getTime() - 10 * 24 * 60 * 60 * 1000),
      dispositivo: "App móvil Android",
    });
    expect(enGracia.estaVigente(ahora)).toBe(false);
    expect(enGracia.puedeRefrescar(ahora)).toBe(true);
    await sesiones.guardar(enGracia);

    const enLimite = Sesion.crear({
      id: "s-limite",
      usuarioId: "u-1",
      tokenHash: "sha:tok-limite",
      expiraEn: new Date(ahora.getTime() - VENTANA_GRACIA_REFRESH_MOVIL_MS),
      ultimaActividadEn: new Date(ahora.getTime() - VENTANA_GRACIA_REFRESH_MOVIL_MS),
      dispositivo: "App móvil",
    });
    await sesiones.guardar(enLimite);

    const uc = new RefrescarSesion(
      usuarios,
      sesiones,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    const resSinMeta = await uc.ejecutar("tok-gracia");
    expect(resSinMeta.token).toBe("token-test-1");
    expect(resSinMeta.expiraEn.getTime()).toBe(ahora.getTime() + DURACION_SESION_MOVIL_MS);
    expect((await sesiones.buscarPorTokenHash("sha:tok-gracia"))?.revocada).toBe(true);
    expect((await sesiones.buscarPorTokenHash("sha:token-test-1"))?.dispositivo).toBe(
      "App móvil Android",
    );

    const resLimite = await uc.ejecutar("tok-limite", {
      dispositivo: "UserAgentGenerico",
      esMovil: true,
    });
    expect(resLimite.expiraEn.getTime()).toBe(ahora.getTime() + DURACION_SESION_MOVIL_MS);
    expect((await sesiones.buscarPorTokenHash("sha:token-test-2"))?.dispositivo).toBe(
      PREFIJO_DISPOSITIVO_MOVIL,
    );
  });

  it("rechaza sesión móvil revocada o vencida fuera de la ventana de gracia de 7 días", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    await usuarios.guardar(crearUsuario(true));

    const movilRevocada = Sesion.crear({
      id: "s-movil-rev",
      usuarioId: "u-1",
      tokenHash: "sha:movil-rev",
      expiraEn: new Date(ahora.getTime() + 5 * 24 * 60 * 60 * 1000),
      ultimaActividadEn: ahora,
      dispositivo: "App móvil Android",
    });
    movilRevocada.revocar(ahora);
    await sesiones.guardar(movilRevocada);

    const movilFueraDeGracia = Sesion.crear({
      id: "s-movil-exp",
      usuarioId: "u-1",
      tokenHash: "sha:movil-exp",
      expiraEn: new Date(ahora.getTime() - VENTANA_GRACIA_REFRESH_MOVIL_MS - 1),
      ultimaActividadEn: new Date(ahora.getTime() - VENTANA_GRACIA_REFRESH_MOVIL_MS - 1),
      dispositivo: "App móvil Android",
    });
    expect(movilFueraDeGracia.puedeRefrescar(ahora)).toBe(false);
    await sesiones.guardar(movilFueraDeGracia);

    const uc = new RefrescarSesion(
      usuarios,
      sesiones,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    await expect(uc.ejecutar("movil-rev", { esMovil: true })).rejects.toThrow(UnauthorizedError);
    await expect(uc.ejecutar("movil-exp", { esMovil: true })).rejects.toThrow(UnauthorizedError);
  });
});
