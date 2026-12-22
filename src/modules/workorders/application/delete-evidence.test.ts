import { describe, expect, it, vi } from "vitest";
import type { FileStorage } from "@/shared/application/file-storage";
import { ConflictError, ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { Evidencia } from "../domain/evidence";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryEvidenciaRepository } from "../infrastructure/in-memory-evidence-repository";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { EliminarEvidencia } from "./delete-evidence";

const ahora = new Date("2026-11-21T15:00:00.000Z");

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

function makeEvidence(id: string, ordenId: string, tipo: "ANTES" | "DESPUES" | "PAGO" | "OTRA" = "PAGO") {
  return Evidencia.crear({
    id,
    ordenId,
    tipo,
    ruta: `/api/uploads/evidencias/${id}.jpg`,
    subidaPorId: "tec-1",
    ahora,
  });
}

describe("EliminarEvidencia", () => {
  it("elimina la evidencia del repositorio, limpia el archivo en FileStorage y retorna su resumen", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();
    await ordenes.guardar(makeOrder("ord-1"));
    await evidencias.guardar(makeEvidence("ev-1", "ord-1", "PAGO"));

    const eliminarArchivo = vi.fn<FileStorage["eliminar"]>().mockResolvedValue(undefined);
    const storage: FileStorage = { guardarDataUrl: vi.fn(), leer: vi.fn(), eliminar: eliminarArchivo };

    const uc = new EliminarEvidencia(ordenes, evidencias, storage);
    const res = await uc.ejecutar("ord-1", "ev-1", { id: "tec-1", rol: "TECNICO" });

    expect(res).toEqual({
      id: "ev-1",
      ordenId: "ord-1",
      tipo: "PAGO",
      ruta: "/api/uploads/evidencias/ev-1.jpg",
    });
    expect(await evidencias.buscarPorId("ev-1")).toBeNull();
    expect(eliminarArchivo).toHaveBeenCalledWith("/api/uploads/evidencias/ev-1.jpg");
  });

  it("permite ADMIN/ASESOR y bloquea TECNICO ajeno o rol no autorizado", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();
    await ordenes.guardar(makeOrder("ord-1", "tec-1"));
    await evidencias.guardar(makeEvidence("ev-1", "ord-1", "ANTES"));
    await evidencias.guardar(makeEvidence("ev-2", "ord-1", "DESPUES"));

    const storage: FileStorage = { guardarDataUrl: vi.fn(), leer: vi.fn(), eliminar: vi.fn().mockResolvedValue(undefined) };
    const uc = new EliminarEvidencia(ordenes, evidencias, storage);

    await expect(
      uc.ejecutar("ord-1", "ev-1", { id: "tec-2", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);

    await expect(
      uc.ejecutar("ord-1", "ev-1", { id: "usr-1", rol: "CLIENTE" as never }),
    ).rejects.toThrow(ForbiddenError);

    const resAdmin = await uc.ejecutar("ord-1", "ev-1", { id: "admin-1", rol: "ADMIN" });
    expect(resAdmin.id).toBe("ev-1");

    const resAsesor = await uc.ejecutar("ord-1", "ev-2", { id: "asesor-1", rol: "ASESOR" });
    expect(resAsesor.id).toBe("ev-2");
  });

  it("rechaza orden CANCELADA con ConflictError y evidencia inexistente o de otra orden con NotFoundError", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();

    await ordenes.guardar(makeOrder("ord-1"));
    await ordenes.guardar(makeOrder("ord-2"));
    const cancelada = makeOrder("ord-cancelada");
    cancelada.cancelar();
    await ordenes.guardar(cancelada);

    await evidencias.guardar(makeEvidence("ev-otra-orden", "ord-2"));
    await evidencias.guardar(makeEvidence("ev-cancelada", "ord-cancelada"));

    const storage: FileStorage = { guardarDataUrl: vi.fn(), leer: vi.fn(), eliminar: vi.fn().mockResolvedValue(undefined) };
    const uc = new EliminarEvidencia(ordenes, evidencias, storage);

    await expect(
      uc.ejecutar("no-existe", "ev-otra-orden", { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);

    await expect(
      uc.ejecutar("ord-cancelada", "ev-cancelada", { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ConflictError);

    await expect(
      uc.ejecutar("ord-1", "no-existe", { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);

    await expect(
      uc.ejecutar("ord-1", "ev-otra-orden", { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);

    expect(await evidencias.buscarPorId("ev-otra-orden")).not.toBeNull();
  });

  it("no falla si la limpieza del archivo en FileStorage arroja error (best-effort)", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();
    await ordenes.guardar(makeOrder("ord-1"));
    await evidencias.guardar(makeEvidence("ev-1", "ord-1", "OTRA"));

    const eliminarArchivo = vi
      .fn<FileStorage["eliminar"]>()
      .mockRejectedValue(new Error("Storage temporalmente caído"));
    const storage: FileStorage = { guardarDataUrl: vi.fn(), leer: vi.fn(), eliminar: eliminarArchivo };

    const uc = new EliminarEvidencia(ordenes, evidencias, storage);
    const res = await uc.ejecutar("ord-1", "ev-1", { id: "admin-1", rol: "ADMIN" });

    expect(res.id).toBe("ev-1");
    expect(await evidencias.buscarPorId("ev-1")).toBeNull();
    expect(eliminarArchivo).toHaveBeenCalledTimes(1);
  });
});
