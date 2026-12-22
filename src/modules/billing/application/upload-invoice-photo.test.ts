import { describe, expect, it, vi } from "vitest";
import type { FileStorage } from "@/shared/application/file-storage";
import { ForbiddenError, ValidationError } from "@/shared/domain/errors";
import { subirFacturaSchema } from "../contracts";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { SubirFacturaFoto } from "./upload-invoice-photo";

describe("SubirFacturaFoto", () => {
  it("sube foto de factura en cobro emitido y rechaza COTIZADO o TECNICO", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.crearPendiente({
        id: "c-1",
        ordenId: "o-1",
        ordenNumero: 1001,
        clienteNombre: "Cliente Uno",
        clienteTelefono: "3001112233",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 150000,
      }),
    );
    await repo.guardar(
      Cobro.restaurar({
        id: "c-cot",
        cobroId: null,
        ordenId: "o-2",
        ordenNumero: 1002,
        ordenEstado: "CONFIRMADA",
        estadoCaja: "COTIZADO",
        clienteNombre: "Cliente Dos",
        clienteTelefono: "3002223344",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 150000,
        valorPagado: 0,
        metodo: null,
        referencia: null,
        numeroFactura: null,
        facturaRuta: null,
        pagadoEn: null,
      }),
    );

    const uc = new SubirFacturaFoto(repo);

    const actualizado = await uc.ejecutar(
      "c-1",
      { facturaRuta: "data:image/png;base64,abc123" },
      { id: "admin-1", rol: "ADMIN" },
    );
    expect(actualizado.facturaRuta).toBe("data:image/png;base64,abc123");

    await expect(
      uc.ejecutar("c-cot", { facturaRuta: "data:image/png;base64,abc" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar("c-1", { facturaRuta: "data:image/png;base64,abc" }, { id: "tec-1", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);
  });

  it("sube a FileStorage solo tras validar estado, reemplaza anterior y mapea StorageValidationError", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.crearPendiente({
        id: "c-1",
        ordenId: "o-1",
        ordenNumero: 1001,
        clienteNombre: "Cliente Uno",
        clienteTelefono: "3001112233",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 150000,
      }),
    );

    const guardarDataUrl = vi
      .fn<FileStorage["guardarDataUrl"]>()
      .mockResolvedValueOnce("/api/uploads/facturas/f1.png")
      .mockResolvedValueOnce("/api/uploads/facturas/f2.png");
    const eliminar = vi.fn<FileStorage["eliminar"]>().mockResolvedValue();
    const uc = new SubirFacturaFoto(repo, { guardarDataUrl, leer: vi.fn(), eliminar });

    const primero = await uc.ejecutar(
      "c-1",
      { facturaRuta: "data:image/png;base64,abc" },
      { id: "admin-1", rol: "ADMIN" },
    );
    expect(primero.facturaRuta).toBe("/api/uploads/facturas/f1.png");
    expect(guardarDataUrl).toHaveBeenCalledWith("facturas", "data:image/png;base64,abc");
    expect(eliminar).not.toHaveBeenCalled();

    const segundo = await uc.ejecutar(
      "c-1",
      { facturaRuta: "data:image/png;base64,def" },
      { id: "admin-1", rol: "ADMIN" },
    );
    expect(segundo.comprobantes).toHaveLength(2);
    expect(segundo.comprobantes.map((c) => c.ruta)).toEqual([
      "/api/uploads/facturas/f1.png",
      "/api/uploads/facturas/f2.png",
    ]);
    expect(eliminar).not.toHaveBeenCalled();

    guardarDataUrl.mockRejectedValueOnce(
      Object.assign(new Error("Formato inválido"), { name: "StorageValidationError" }),
    );
    await expect(
      uc.ejecutar("c-1", { facturaRuta: "data:image/png;base64,bad" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);

    guardarDataUrl
      .mockResolvedValueOnce("/api/uploads/facturas/f3.png")
      .mockResolvedValueOnce("/api/uploads/facturas/f4.png");
    const multi = await uc.ejecutar(
      "c-1",
      { facturas: ["data:image/png;base64,g1", "data:image/png;base64,g2"] },
      { id: "admin-1", rol: "ADMIN" },
    );
    expect(multi.comprobantes).toHaveLength(4);
    expect(multi.comprobantes.map((c) => c.ruta)).toContain("/api/uploads/facturas/f4.png");
  });

  it("acepta data:image/(png|jpeg|jpg|webp), /api/uploads/facturas/... y https://... pero rechaza javascript: y otros strings", async () => {
    expect(subirFacturaSchema.safeParse({ facturaRuta: "data:image/png;base64,abc" }).success).toBe(true);
    expect(subirFacturaSchema.safeParse({ facturaRuta: "data:image/jpeg;base64,abc" }).success).toBe(true);
    expect(subirFacturaSchema.safeParse({ facturaRuta: "data:image/webp;base64,abc" }).success).toBe(true);
    expect(subirFacturaSchema.safeParse({ facturaRuta: "/api/uploads/facturas/f1.png" }).success).toBe(true);
    expect(
      subirFacturaSchema.safeParse({
        facturaRuta: "https://cdn.example.com/facturas/f1.png",
      }).success,
    ).toBe(true);

    expect(subirFacturaSchema.safeParse({ facturaRuta: "javascript:alert(1)" }).success).toBe(false);
    expect(subirFacturaSchema.safeParse({ facturaRuta: "data:image/svg+xml;base64,abc" }).success).toBe(false);
    expect(subirFacturaSchema.safeParse({ facturaRuta: "/api/uploads/facturas/../secret.png" }).success).toBe(false);
    expect(subirFacturaSchema.safeParse({ facturaRuta: "http://example.com/f1.png" }).success).toBe(false);
    expect(subirFacturaSchema.safeParse({ facturaRuta: "archivo-cualquiera" }).success).toBe(false);

    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.crearPendiente({
        id: "c-sec",
        ordenId: "o-sec",
        ordenNumero: 1004,
        clienteNombre: "Cliente Sec",
        clienteTelefono: "3004445566",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 150000,
      }),
    );
    const uc = new SubirFacturaFoto(repo);
    await expect(
      uc.ejecutar("c-sec", { facturaRuta: "javascript:alert(1)" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);
  });
});