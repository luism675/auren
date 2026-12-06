import { describe, expect, it } from "vitest";
import { InMemoryReferidoRepository } from "../infrastructure/in-memory-retention-repository";
import { RegistrarReferido } from "./create-referral";

const fixedClock = { ahora: () => new Date("2026-03-05T16:30:00.000Z") };

function makeIds(valor = "ref-nuevo") {
  return { nuevo: () => valor };
}

describe("RegistrarReferido", () => {
  it("registra el referido con estado inicial PENDIENTE y normaliza dígitos del teléfono", async () => {
    const repo = new InMemoryReferidoRepository();
    const uc = new RegistrarReferido(repo, makeIds("ref-1"), fixedClock);

    const creado = await uc.ejecutar({
      referidorId: "  cli-1  ",
      nombre: "  Asados El Patio  ",
      telefono: "+57 (301) 876-5432",
    });

    expect(creado).toMatchObject({
      id: "ref-1",
      referidorId: "cli-1",
      nombre: "Asados El Patio",
      telefono: "573018765432",
      estado: "PENDIENTE",
      recompensaEntregada: false,
      notas: null,
      createdAt: "2026-03-05T16:30:00.000Z",
    });

    const guardado = await repo.buscarPorId("ref-1");
    expect(guardado?.toDto().telefono).toBe("573018765432");
  });

  it("rechaza referidor vacío, nombre corto o teléfono con menos de 7 dígitos", async () => {
    const repo = new InMemoryReferidoRepository();
    const uc = new RegistrarReferido(repo, makeIds(), fixedClock);

    await expect(
      uc.ejecutar({ referidorId: "  ", nombre: "Carlos", telefono: "3001234567" }),
    ).rejects.toMatchObject({ code: "VALIDATION" });

    await expect(
      uc.ejecutar({ referidorId: "cli-1", nombre: " A ", telefono: "3001234567" }),
    ).rejects.toMatchObject({ code: "VALIDATION" });

    await expect(
      uc.ejecutar({ referidorId: "cli-1", nombre: "Carlos Ruiz", telefono: "123-456" }),
    ).rejects.toMatchObject({ code: "VALIDATION" });
  });
});
