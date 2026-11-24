import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { Sesion } from "../domain/session";
import { Usuario } from "../domain/user";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { EliminarUsuario } from "./delete-user";

const baseDate = new Date("2026-11-20T15:00:00.000Z");
const deleteDate = new Date("2026-11-22T18:30:00.000Z");
const clock: Clock = { ahora: () => deleteDate };

describe("EliminarUsuario", () => {
  it("aplica soft delete por defecto, revoca sesiones y oculta al usuario en consultas", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-2",
        nombre: "Carlos",
        apellido: "Ramírez",
        email: "carlos@auren.co",
        telefono: "3004128890",
        rol: "TECNICO",
        passwordHash: "hash:1",
        createdAt: baseDate,
      }),
    );
    await sesiones.guardar(
      Sesion.crear({
        id: "s-2",
        usuarioId: "u-2",
        tokenHash: "sha:tok-2",
        expiraEn: new Date("2026-11-27T15:00:00.000Z"),
      }),
    );

    const uc = new EliminarUsuario(usuarios, sesiones, clock);
    await uc.ejecutar("u-2", {}, { id: "admin-1", rol: "ADMIN" });

    expect(await usuarios.buscarPorId("u-2")).toBeNull();
    expect(await usuarios.buscarPorEmail("carlos@auren.co")).toBeNull();
    expect(await usuarios.listar()).toHaveLength(0);

    const sesion = await sesiones.buscarPorId("s-2");
    expect(sesion?.revocada).toBe(true);
  });

  it("elimina físicamente cuando permanente es true y revoca sesiones", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-3",
        nombre: "Laura",
        apellido: "Arango",
        email: "laura@auren.co",
        telefono: null,
        rol: "ASESOR",
        passwordHash: "hash:2",
        createdAt: baseDate,
      }),
    );
    await sesiones.guardar(
      Sesion.crear({
        id: "s-3",
        usuarioId: "u-3",
        tokenHash: "sha:tok-3",
        expiraEn: new Date("2026-11-27T15:00:00.000Z"),
      }),
    );

    const uc = new EliminarUsuario(usuarios, sesiones, clock);
    await uc.ejecutar("u-3", { permanente: true }, { id: "admin-1", rol: "ADMIN" });

    expect(await usuarios.buscarPorId("u-3")).toBeNull();
    const sesion = await sesiones.buscarPorId("s-3");
    expect(sesion?.revocada).toBe(true);
  });

  it("impide autoeliminación, acceso sin ADMIN o usuario inexistente", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const uc = new EliminarUsuario(usuarios, sesiones, clock);

    await usuarios.guardar(
      Usuario.crear({
        id: "admin-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: null,
        rol: "ADMIN",
        passwordHash: "hash:1",
        createdAt: baseDate,
      }),
    );

    await expect(
      uc.ejecutar("admin-1", {}, { id: "u-2", rol: "ASESOR" }),
    ).rejects.toThrow(ForbiddenError);

    await expect(
      uc.ejecutar("admin-1", {}, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar("no-existe", {}, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);
  });
});
