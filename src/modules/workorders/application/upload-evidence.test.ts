import { describe, expect, it, vi } from "vitest";
import type { UsuariosQuery } from "@/modules/identity";
import type { Clock } from "@/shared/application/clock";
import type { FileStorage } from "@/shared/application/file-storage";
import type { IdGenerator } from "@/shared/application/id-generator";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/shared/domain/errors";
import { subirEvidenciaSchema } from "../contracts";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryEvidenciaRepository } from "../infrastructure/in-memory-evidence-repository";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { SubirEvidencia } from "./upload-evidence";

const ahora = new Date("2026-11-21T15:00:00.000Z");
const clock: Clock = { ahora: () => ahora };
const IMAGEN_BASE64 = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/";

const usuarios: UsuariosQuery = {
  async listarTecnicos() { return []; },
  async obtenerNombre(id) {
    if (id === "tec-1") return "Carlos Ramírez";
    if (id === "admin-1") return "Laura Gómez";
    return null;
  },
  async existeTecnicoActivo() { return true; },
};

function makeOrder(id: string, tecnicoId: string | null = "tec-1") {
  return OrdenServicio.crear({
    id,
    numero: 1001,
    clienteId: "cli-1",
    sedeId: "sede-1",
    servicioId: "srv-1",
    tecnicoId,
    fechaProgramada: ahora,
    valorCotizado: 150000,
    observaciones: null,
    frecuenciaRefuerzoDias: 90,
    ahora,
  });
}

describe("SubirEvidencia", () => {
  it("guarda la foto en FileStorage, persiste la evidencia e hidrata subidaPorNombre", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();
    await ordenes.guardar(makeOrder("ord-1"));

    const guardarDataUrl = vi
      .fn<FileStorage["guardarDataUrl"]>()
      .mockResolvedValue("/api/uploads/evidencias/foto-1.jpg");
    const storage: FileStorage = { guardarDataUrl, leer: vi.fn(), eliminar: vi.fn() };
    const ids: IdGenerator = { nuevo: () => "11111111-1111-4111-8111-111111111111" };

    const uc = new SubirEvidencia(ordenes, evidencias, usuarios, storage, ids, clock);
    const res = await uc.ejecutar(
      "ord-1",
      { tipo: "ANTES", imagenDataUrl: IMAGEN_BASE64 },
      { id: "tec-1", rol: "TECNICO" },
    );

    expect(guardarDataUrl).toHaveBeenCalledWith("evidencias", IMAGEN_BASE64);
    expect(res).toEqual({
      id: "11111111-1111-4111-8111-111111111111",
      ordenId: "ord-1",
      tipo: "ANTES",
      ruta: "/api/uploads/evidencias/foto-1.jpg",
      subidaPorNombre: "Carlos Ramírez",
      createdAt: ahora.toISOString(),
    });
  });

  it("es idempotente cuando llega el mismo clientId para la misma orden y evita reescribir en FileStorage", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();
    await ordenes.guardar(makeOrder("ord-1"));
    await ordenes.guardar(makeOrder("ord-2"));

    const guardarDataUrl = vi
      .fn<FileStorage["guardarDataUrl"]>()
      .mockResolvedValue("/api/uploads/evidencias/foto-idem.jpg");
    const storage: FileStorage = { guardarDataUrl, leer: vi.fn(), eliminar: vi.fn() };
    const ids: IdGenerator = { nuevo: () => "unused-id" };
    const clientId = "22222222-2222-4222-8222-222222222222";

    const uc = new SubirEvidencia(ordenes, evidencias, usuarios, storage, ids, clock);
    const primera = await uc.ejecutar(
      "ord-1",
      { tipo: "DESPUES", imagenDataUrl: IMAGEN_BASE64, clientId },
      { id: "tec-1", rol: "TECNICO" },
    );
    const segunda = await uc.ejecutar(
      "ord-1",
      { tipo: "DESPUES", imagenDataUrl: IMAGEN_BASE64, clientId },
      { id: "tec-1", rol: "TECNICO" },
    );

    expect(guardarDataUrl).toHaveBeenCalledTimes(1);
    expect(segunda).toEqual(primera);

    await expect(
      uc.ejecutar(
        "ord-2",
        { tipo: "DESPUES", imagenDataUrl: IMAGEN_BASE64, clientId },
        { id: "tec-1", rol: "TECNICO" },
      ),
    ).rejects.toThrow(ConflictError);
  });

  it("valida permisos, orden existente, estado CANCELADA y mapea StorageValidationError", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();
    await ordenes.guardar(makeOrder("ord-1"));

    const cancelada = makeOrder("ord-cancelada");
    cancelada.cancelar();
    await ordenes.guardar(cancelada);

    const guardarDataUrl = vi
      .fn<FileStorage["guardarDataUrl"]>()
      .mockRejectedValue(
        Object.assign(new Error("La imagen excede el tamaño máximo"), {
          name: "StorageValidationError",
        }),
      );
    const storage: FileStorage = { guardarDataUrl, leer: vi.fn(), eliminar: vi.fn() };
    const ids: IdGenerator = { nuevo: () => "33333333-3333-4333-8333-333333333333" };

    const uc = new SubirEvidencia(ordenes, evidencias, usuarios, storage, ids, clock);

    await expect(
      uc.ejecutar(
        "ord-1",
        { tipo: "OTRA", imagenDataUrl: IMAGEN_BASE64 },
        { id: "tec-2", rol: "TECNICO" },
      ),
    ).rejects.toThrow(ForbiddenError);

    await expect(
      uc.ejecutar(
        "no-existe",
        { tipo: "OTRA", imagenDataUrl: IMAGEN_BASE64 },
        { id: "admin-1", rol: "ADMIN" },
      ),
    ).rejects.toThrow(NotFoundError);

    await expect(
      uc.ejecutar(
        "ord-cancelada",
        { tipo: "OTRA", imagenDataUrl: IMAGEN_BASE64 },
        { id: "admin-1", rol: "ADMIN" },
      ),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar(
        "ord-1",
        { tipo: "OTRA", imagenDataUrl: IMAGEN_BASE64 },
        { id: "admin-1", rol: "ADMIN" },
      ),
    ).rejects.toThrow(ValidationError);

    expect(subirEvidenciaSchema.safeParse({ imagenDataUrl: IMAGEN_BASE64 }).success).toBe(true);
    expect(subirEvidenciaSchema.safeParse({ imagenDataUrl: "javascript:alert(1)" }).success).toBe(
      false,
    );
  });
});
