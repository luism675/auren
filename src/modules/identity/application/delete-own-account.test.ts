import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import { NotFoundError, ValidationError } from "@/shared/domain/errors";
import { Sesion } from "../domain/session";
import { Usuario } from "../domain/user";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { EliminarMiCuenta } from "./delete-own-account";

const baseDate = new Date("2026-11-20T15:00:00.000Z");
const deleteDate = new Date("2026-11-23T10:00:00.000Z");
const clock: Clock = { ahora: () => deleteDate };

describe("EliminarMiCuenta", () => {
  it("aplica soft delete a la cuenta propia y revoca sus sesiones", async () => {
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

    const uc = new EliminarMiCuenta(usuarios, sesiones, clock);
    await uc.ejecutar({}, { id: "u-2", rol: "TECNICO" });

    expect(await usuarios.buscarPorId("u-2")).toBeNull();
    const sesion = await sesiones.buscarPorId("s-2");
    expect(sesion?.revocada).toBe(true);
  });

  it("elimina permanentemente la cuenta propia cuando permanente es true", async () => {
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

    const uc = new EliminarMiCuenta(usuarios, sesiones, clock);
    await uc.ejecutar({ permanente: true }, { id: "u-3", rol: "ASESOR" });

    expect(await usuarios.buscarPorId("u-3")).toBeNull();
  });

  it("impide que el único administrador activo elimine su cuenta pero permite si hay otro admin activo", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();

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

    const uc = new EliminarMiCuenta(usuarios, sesiones, clock);

    await expect(
      uc.ejecutar({}, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);

    await usuarios.guardar(
      Usuario.crear({
        id: "admin-2",
        nombre: "Andrés",
        apellido: "Gómez",
        email: "andres@auren.co",
        telefono: null,
        rol: "ADMIN",
        passwordHash: "hash:2",
        createdAt: baseDate,
      }),
    );

    await uc.ejecutar({}, { id: "admin-1", rol: "ADMIN" });
    expect(await usuarios.buscarPorId("admin-1")).toBeNull();
    expect(await usuarios.buscarPorId("admin-2")).not.toBeNull();

    await expect(
      uc.ejecutar({}, { id: "no-existe", rol: "ASESOR" }),
    ).rejects.toThrow(NotFoundError);
  });
});
