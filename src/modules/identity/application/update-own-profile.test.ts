import { describe, expect, it } from "vitest";
import { ConflictError, NotFoundError } from "@/shared/domain/errors";
import { Usuario } from "../domain/user";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { ActualizarMiPerfil } from "./update-own-profile";

const baseDate = new Date("2026-11-20T15:00:00.000Z");

describe("ActualizarMiPerfil", () => {
  it("actualiza los datos personales del usuario autenticado", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carlos",
        apellido: "Ramírez",
        email: "carlos@auren.co",
        telefono: "3004128890",
        rol: "TECNICO",
        passwordHash: "hash:1",
        createdAt: baseDate,
      }),
    );

    const uc = new ActualizarMiPerfil(usuarios);
    const actualizado = await uc.ejecutar(
      {
        nombre: "Carlos Andrés",
        apellido: "Ramírez Gómez",
        email: "carlos.andres@auren.co",
        telefono: "310 555 9988",
      },
      { id: "u-1", rol: "TECNICO" },
    );

    expect(actualizado).toEqual({
      id: "u-1",
      nombre: "Carlos Andrés",
      apellido: "Ramírez Gómez",
      email: "carlos.andres@auren.co",
      telefono: "3105559988",
      rol: "TECNICO",
      activo: true,
      avatar: null,
      createdAt: baseDate.toISOString(),
    });
  });

  it("actualiza el avatar del usuario autenticado y lo persiste en el repositorio", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carlos",
        apellido: "Ramírez",
        email: "carlos@auren.co",
        telefono: "3004128890",
        rol: "TECNICO",
        passwordHash: "hash:1",
        createdAt: baseDate,
      }),
    );

    const uc = new ActualizarMiPerfil(usuarios);
    const actualizado = await uc.ejecutar(
      { avatar: "critters:bosque" },
      { id: "u-1", rol: "TECNICO" },
    );

    expect(actualizado.avatar).toBe("critters:bosque");

    const guardado = await usuarios.buscarPorId("u-1");
    expect(guardado?.toDto().avatar).toBe("critters:bosque");
  });

  it("lanza error si el correo pertenece a otra cuenta o si el usuario no existe", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: null,
        rol: "ADMIN",
        passwordHash: "hash:1",
        createdAt: baseDate,
      }),
    );
    await usuarios.guardar(
      Usuario.crear({
        id: "u-2",
        nombre: "Laura",
        apellido: "Arango",
        email: "laura@auren.co",
        telefono: null,
        rol: "ASESOR",
        passwordHash: "hash:2",
        createdAt: baseDate,
      }),
    );

    const uc = new ActualizarMiPerfil(usuarios);

    await expect(
      uc.ejecutar(
        {
          nombre: "Laura",
          apellido: "Arango",
          email: "carolina@auren.co",
          telefono: "",
        },
        { id: "u-2", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ConflictError);

    await expect(
      uc.ejecutar(
        {
          nombre: "Fantasma",
          apellido: "Usuario",
          email: "fantasma@auren.co",
          telefono: "",
        },
        { id: "inexistente", rol: "TECNICO" },
      ),
    ).rejects.toThrow(NotFoundError);
  });
});
