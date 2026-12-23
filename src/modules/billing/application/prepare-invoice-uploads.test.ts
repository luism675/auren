import { describe, expect, it, vi } from "vitest";
import type { SubidaDirectaStorage } from "@/shared/application/file-storage";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { prepararFacturasSchema } from "../contracts";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { PrepararSubidaFacturas } from "./prepare-invoice-uploads";

const admin = { id: "admin-1", rol: "ADMIN" } as const;
const dto = { tipos: ["image/png" as const, "image/jpeg" as const] };

async function preparar(prepararSubida: SubidaDirectaStorage["prepararSubida"]) {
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
  return new PrepararSubidaFacturas(repo, { prepararSubida });
}

describe("PrepararSubidaFacturas", () => {
  it("entrega una subida por imagen en la carpeta de facturas", async () => {
    const firmar = vi.fn(async (carpeta: string, tipo: string) => ({
      ruta: `/api/uploads/${carpeta}/${tipo.slice(6)}`,
      url: `https://storage.test/${tipo}`,
    }));
    const uc = await preparar(firmar);

    const { subidas } = await uc.ejecutar("c-1", dto, admin);
    expect(subidas?.map((s) => s.ruta)).toEqual([
      "/api/uploads/facturas/png",
      "/api/uploads/facturas/jpeg",
    ]);
  });

  it("devuelve null si el almacenamiento no admite subida directa", async () => {
    const uc = await preparar(async () => null);
    expect(await uc.ejecutar("c-1", dto, admin)).toEqual({ subidas: null });
  });

  it("no firma nada sin permiso o sin cobro", async () => {
    const firmar = vi.fn(async () => null);
    const uc = await preparar(firmar);

    await expect(uc.ejecutar("c-1", dto, { id: "t-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
    await expect(uc.ejecutar("otro", dto, admin)).rejects.toThrow(NotFoundError);
    expect(firmar).not.toHaveBeenCalled();
  });

  it("limita la cantidad y los tipos de imagen", () => {
    expect(prepararFacturasSchema.safeParse({ tipos: Array(11).fill("image/png") }).success).toBe(false);
    expect(prepararFacturasSchema.safeParse({ tipos: ["image/svg+xml"] }).success).toBe(false);
  });
});
