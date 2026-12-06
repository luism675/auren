import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { UnauthorizedError } from "@/shared/domain/errors";
import { INACTIVIDAD_MAX_MS, Sesion } from "../domain/session";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { RegistrarActividadSesion } from "./record-session-activity";

const ahora = new Date("2026-11-20T15:30:00.000Z");
const clock: Clock = { ahora: () => ahora };
const tokenHasher: TokenHasher = { hashear: (t) => `sha:${t}` };

describe("RegistrarActividadSesion", () => {
  it("actualiza última actividad y ruta en una sesión vigente", async () => {
    const sesiones = new InMemorySesionRepository();
    await sesiones.guardar(
      Sesion.crear({
        id: "s-1",
        usuarioId: "u-1",
        tokenHash: "sha:tok-1",
        expiraEn: new Date("2026-11-20T23:00:00.000Z"),
        ultimaActividadEn: new Date("2026-11-20T15:00:00.000Z"),
      }),
    );

    const uc = new RegistrarActividadSesion(sesiones, tokenHasher, clock);
    const res = await uc.ejecutar("tok-1", "  /panel/ordenes  ");
    expect(res).toEqual({ ok: true });

    const actualizada = await sesiones.buscarPorTokenHash("sha:tok-1");
    expect(actualizada?.ultimaActividadEn.getTime()).toBe(ahora.getTime());
    expect(actualizada?.ultimaRuta).toBe("/panel/ordenes");
  });

  it("trunca rutas largas a 200 caracteres y limpia ruta nula", async () => {
    const sesiones = new InMemorySesionRepository();
    await sesiones.guardar(
      Sesion.crear({
        id: "s-1",
        usuarioId: "u-1",
        tokenHash: "sha:tok-1",
        expiraEn: new Date("2026-11-20T23:00:00.000Z"),
        ultimaActividadEn: ahora,
        ultimaRuta: "/inicio",
      }),
    );

    const uc = new RegistrarActividadSesion(sesiones, tokenHasher, clock);
    const rutaLarga = `/${"a".repeat(250)}`;
    await uc.ejecutar("tok-1", rutaLarga);

    let sesion = await sesiones.buscarPorTokenHash("sha:tok-1");
    expect(sesion?.ultimaRuta?.length).toBe(200);

    await uc.ejecutar("tok-1", null);
    sesion = await sesiones.buscarPorTokenHash("sha:tok-1");
    expect(sesion?.ultimaRuta).toBeNull();
  });

  it("rechaza token nulo, inexistente, revocado, expirado o inactivo", async () => {
    const sesiones = new InMemorySesionRepository();
    const revocada = Sesion.crear({
      id: "s-rev",
      usuarioId: "u-1",
      tokenHash: "sha:rev",
      expiraEn: new Date("2026-11-20T23:00:00.000Z"),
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
        expiraEn: new Date("2026-11-20T23:00:00.000Z"),
        ultimaActividadEn: new Date(ahora.getTime() - INACTIVIDAD_MAX_MS - 1),
      }),
    );

    const uc = new RegistrarActividadSesion(sesiones, tokenHasher, clock);
    await expect(uc.ejecutar(null, "/panel")).rejects.toThrow(UnauthorizedError);
    await expect(uc.ejecutar("inexistente", "/panel")).rejects.toThrow(UnauthorizedError);
    await expect(uc.ejecutar("rev", "/panel")).rejects.toThrow(UnauthorizedError);
    await expect(uc.ejecutar("exp", "/panel")).rejects.toThrow(UnauthorizedError);
    await expect(uc.ejecutar("ina", "/panel")).rejects.toThrow(UnauthorizedError);
  });
});
