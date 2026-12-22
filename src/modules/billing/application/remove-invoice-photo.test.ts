import { describe, expect, it, vi } from "vitest";
import type { FileStorage } from "@/shared/application/file-storage";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { EliminarFacturaFoto } from "./remove-invoice-photo";

describe("EliminarFacturaFoto", () => {
  it("elimina un comprobante específico del cobro y del almacenamiento", async () => {
    const repo = new InMemoryCobroRepository();
    const cobro = Cobro.crearPendiente({
      id: "c-1",
      ordenId: "o-1",
      ordenNumero: 1001,
      clienteNombre: "Cliente Uno",
      clienteTelefono: "3001112233",
      servicioNombre: "Fumigación",
      fechaServicio: null,
      valor: 150000,
    });
    cobro.agregarComprobantes(["/api/uploads/facturas/f1.png", "/api/uploads/facturas/f2.png"]);
    await repo.guardar(cobro);

    const primeroId = cobro.comprobantes[0]!.id;
    const eliminar = vi.fn<FileStorage["eliminar"]>().mockResolvedValue();
    const uc = new EliminarFacturaFoto(repo, {
      guardarDataUrl: vi.fn(),
      leer: vi.fn(),
      eliminar,
    });

    const actualizado = await uc.ejecutar("c-1", primeroId, { id: "admin-1", rol: "ADMIN" });
    expect(actualizado.comprobantes).toHaveLength(1);
    expect(actualizado.facturaRuta).toBe("/api/uploads/facturas/f2.png");
    expect(eliminar).toHaveBeenCalledWith("/api/uploads/facturas/f1.png");

    await expect(
      uc.ejecutar("c-1", "inexistente", { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);

    await expect(
      uc.ejecutar("c-1", primeroId, { id: "tec-1", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);
  });

  it("guarda en repositorio antes de eliminar el archivo físico", async () => {
    const ordenEventos: string[] = [];
    const repo = new InMemoryCobroRepository();
    const cobro = Cobro.crearPendiente({
      id: "c-2",
      ordenId: "o-2",
      ordenNumero: 1002,
      clienteNombre: "Cliente Dos",
      clienteTelefono: "3002223344",
      servicioNombre: "Fumigación",
      fechaServicio: null,
      valor: 150000,
    });
    cobro.agregarComprobantes(["/api/uploads/facturas/f1.png"]);
    await repo.guardar(cobro);

    const guardarOriginal = repo.guardar.bind(repo);
    repo.guardar = async (c) => {
      ordenEventos.push("repo.guardar");
      return guardarOriginal(c);
    };

    const eliminar = vi.fn<FileStorage["eliminar"]>().mockImplementation(async () => {
      ordenEventos.push("storage.eliminar");
    });

    const uc = new EliminarFacturaFoto(repo, {
      guardarDataUrl: vi.fn(),
      leer: vi.fn(),
      eliminar,
    });

    await uc.ejecutar("c-2", cobro.comprobantes[0]!.id, { id: "admin-1", rol: "ADMIN" });
    expect(ordenEventos).toEqual(["repo.guardar", "storage.eliminar"]);

    const repoFalla = new InMemoryCobroRepository();
    const cobroFalla = Cobro.crearPendiente({
      id: "c-3",
      ordenId: "o-3",
      ordenNumero: 1003,
      clienteNombre: "Cliente Tres",
      clienteTelefono: "3003334455",
      servicioNombre: "Fumigación",
      fechaServicio: null,
      valor: 150000,
    });
    cobroFalla.agregarComprobantes(["/api/uploads/facturas/f2.png"]);
    await repoFalla.guardar(cobroFalla);
    repoFalla.guardar = async () => {
      throw new Error("DB failure");
    };

    const eliminarNoLlamado = vi.fn<FileStorage["eliminar"]>().mockResolvedValue();
    const ucFalla = new EliminarFacturaFoto(repoFalla, {
      guardarDataUrl: vi.fn(),
      leer: vi.fn(),
      eliminar: eliminarNoLlamado,
    });

    await expect(
      ucFalla.ejecutar("c-3", cobroFalla.comprobantes[0]!.id, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow("DB failure");
    expect(eliminarNoLlamado).not.toHaveBeenCalled();
  });
});
