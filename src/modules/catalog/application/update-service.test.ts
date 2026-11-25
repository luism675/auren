import { describe, expect, it } from "vitest";
import { ConflictError, ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { Servicio } from "../domain/service";
import { InMemoryServicioRepository } from "../infrastructure/in-memory-service-repository";
import { ActualizarServicio } from "./update-service";

const admin = { id: "u1", rol: "ADMIN" as const };
const asesor = { id: "u2", rol: "ASESOR" as const };

describe("ActualizarServicio", () => {
  it("actualiza nombre, tarifas por m² y estado cuando es ADMIN", async () => {
    const repo = new InMemoryServicioRepository();
    await repo.guardar(
      Servicio.crear({
        id: "s-1",
        nombre: "Control general",
        descripcion: "Inicial",
        precioMinM2: 1500,
        precioMaxM2: 2500,
        frecuenciaRefuerzoDias: 90,
        requiereCertificado: true,
      }),
    );

    const uc = new ActualizarServicio(repo);
    const actualizado = await uc.ejecutar(
      "s-1",
      { nombre: "Control residencial", precioMinM2: 1800, precioMaxM2: 3000, activo: false },
      admin,
    );

    expect(actualizado.nombre).toBe("Control residencial");
    expect(actualizado.precioMinM2).toBe(1800);
    expect(actualizado.precioMaxM2).toBe(3000);
    expect(actualizado.activo).toBe(false);
  });

  it("rechaza actualización parcial que deje máximo menor al mínimo", async () => {
    const repo = new InMemoryServicioRepository();
    await repo.guardar(
      Servicio.crear({
        id: "s-1",
        nombre: "Control general",
        descripcion: null,
        precioMinM2: 2000,
        precioMaxM2: 3500,
        frecuenciaRefuerzoDias: 90,
        requiereCertificado: true,
      }),
    );

    const uc = new ActualizarServicio(repo);
    await expect(uc.ejecutar("s-1", { precioMaxM2: 1500 }, admin)).rejects.toThrow(ValidationError);
    await expect(uc.ejecutar("s-1", { precioMinM2: 4000 }, admin)).rejects.toThrow(ValidationError);
  });

  it("valida permisos, existencia y unicidad de nombre", async () => {
    const repo = new InMemoryServicioRepository();
    await repo.guardar(
      Servicio.crear({
        id: "s-1",
        nombre: "Control general",
        descripcion: null,
        precioMinM2: 1500,
        precioMaxM2: 2500,
        frecuenciaRefuerzoDias: 90,
        requiereCertificado: true,
      }),
    );
    await repo.guardar(
      Servicio.crear({
        id: "s-2",
        nombre: "Control de roedores",
        descripcion: null,
        precioMinM2: 1800,
        precioMaxM2: 3200,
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
