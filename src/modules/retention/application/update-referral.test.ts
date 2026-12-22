import { describe, expect, it } from "vitest";
import { actualizarReferidoSchema } from "../contracts";
import { Referido } from "../domain/referral";
import { InMemoryReferidoRepository } from "../infrastructure/in-memory-retention-repository";
import { ActualizarReferido } from "./update-referral";

const asesor = { id: "u1", rol: "ASESOR" as const };
const tecnico = { id: "u2", rol: "TECNICO" as const };

function buildUseCase() {
  const repo = new InMemoryReferidoRepository([
    Referido.restaurar({
      id: "ref-1",
      referidorId: "cli-1",
      referidorNombre: "Restaurante La Fogata",
      referidorTelefono: "3005148899",
      referidorCodigo: "FOGATA01",
      nombre: "Asados El Patio",
      telefono: "3018765432",
      estado: "PENDIENTE",
      recompensaEntregada: false,
      notas: null,
      createdAt: "2026-02-02T10:00:00.000Z",
    }),
  ]);
  return { repo, uc: new ActualizarReferido(repo) };
}

describe("ActualizarReferido", () => {
  it("actualiza estado, recompensa y normaliza notas vacías a null", async () => {
    const { repo, uc } = buildUseCase();
    const dto = actualizarReferidoSchema.parse({
      estado: "CONVERTIDO",
      recompensaEntregada: true,
      notas: "   ",
    });

    const { antes, despues } = await uc.ejecutar("ref-1", dto, asesor);
    expect(antes.estado).not.toBe(despues.estado);
    expect(despues).toMatchObject({
      id: "ref-1",
      estado: "CONVERTIDO",
      recompensaEntregada: true,
      notas: null,
    });

    const guardado = await repo.buscarPorId("ref-1");
    expect(guardado?.toDto().estado).toBe("CONVERTIDO");
  });

  it("lanza NotFoundError si el referido no existe", async () => {
    const { uc } = buildUseCase();
    const dto = actualizarReferidoSchema.parse({
      estado: "CONTACTADO",
      recompensaEntregada: false,
      notas: "Llamado hoy",
    });

    await expect(uc.ejecutar("inexistente", dto, asesor)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("rechaza roles no autorizados", async () => {
    const { uc } = buildUseCase();
    const dto = actualizarReferidoSchema.parse({
      estado: "CONTACTADO",
      recompensaEntregada: false,
      notas: "",
    });

    await expect(uc.ejecutar("ref-1", dto, tecnico)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});
