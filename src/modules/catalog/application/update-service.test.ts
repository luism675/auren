import { describe, expect, it } from "vitest";
import { ConflictError, ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { Servicio } from "../domain/service";
import { InMemoryServicioRepository } from "../infrastructure/in-memory-service-repository";
import { ActualizarServicio } from "./update-service";

const admin = { id: "u1", rol: "ADMIN" as const };
const asesor = { id: "u2", rol: "ASESOR" as const };

describe("ActualizarServicio", () => {
  it("actualiza nombre, precio y estado cuando es ADMIN", async () => {
    const repo = new InMemoryServicioRepository();
    await repo.guardar(
      Servicio.crear({
        id: "s-1",
        nombre: "Control general",
        descripcion: "Inicial",
        precioBase: 100000,
        frecuenciaRefuerzoDias: 90,
        requiereCertificado: true,
      }),
    );

    const uc = new ActualizarServicio(repo);
    const actualizado = await uc.ejecutar(
      "s-1",
      { nombre: "Control residencial", precioBase: 140000, activo: false },
      admin,
    );

    expect(actualizado.nombre).toBe("Control residencial");
    expect(actualizado.precioBase).toBe(140000);
    expect(actualizado.activo).toBe(false);
  });

  it("valida permisos, existencia y unicidad de nombre", async () => {
    const repo = new InMemoryServicioRepository();
    await repo.guardar(
      Servicio.crear({
        id: "s-1",
        nombre: "Control general",
        descripcion: null,
        precioBase: 100000,
        frecuenciaRefuerzoDias: 90,
        requiereCertificado: true,
      }),
    );
    await repo.guardar(
      Servicio.crear({
        id: "s-2",
        nombre: "Control de roedores",
        descripcion: null,
        precioBase: 160000,
        frecuenciaRefuerzoDias: 30,
        requiereCertificado: true,
      }),
    );

    const uc = new ActualizarServicio(repo);
    await expect(uc.ejecutar("s-1", { nombre: "X" }, asesor)).rejects.toThrow(ForbiddenError);
    await expect(uc.ejecutar("no-existe", { nombre: "Nuevo" }, admin)).rejects.toThrow(
      NotFoundError,
    );
    await expect(
      uc.ejecutar("s-1", { nombre: "control de roedores" }, admin),
    ).rejects.toThrow(ConflictError);
  });
});
