import { describe, expect, it } from "vitest";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { Cliente } from "../domain/customer";
import { InMemoryClienteRepository } from "../infrastructure/in-memory-customer-repository";
import { ObtenerCliente } from "./get-customer";

describe("ObtenerCliente", () => {
  it("obtiene cliente por id, valida existencia y permisos", async () => {
    const repo = new InMemoryClienteRepository();
    await repo.guardar(
      Cliente.crear({
        id: "c-1",
        tipo: "PERSONA",
        nombre: "Camila",
        apellido: "Salazar",
        razonSocial: "",
        documento: "",
        telefono: "3146723309",
        correo: "",
        codigoReferido: "CAMIL01",
        aceptaContacto: true,
        notas: "",
        ahora: new Date("2026-11-21T10:00:00.000Z"),
        sedeInicial: {
          id: "s-1",
          nombre: "Casa",
          direccion: "Calle 38 Sur # 27-90",
          barrio: "",
          municipio: "Envigado",
          linkMaps: "",
          tipoLugar: "Casa",
          contactoNombre: "",
          contactoTelefono: "",
          notas: "",
        },
      }),
    );

    const uc = new ObtenerCliente(repo);
    const encontrado = await uc.ejecutar("c-1", { id: "admin-1", rol: "ADMIN" });
    expect(encontrado.id).toBe("c-1");

    await expect(uc.ejecutar("no-existe", { id: "admin-1", rol: "ADMIN" })).rejects.toThrow(
      NotFoundError,
    );
    await expect(uc.ejecutar("c-1", { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(
      ForbiddenError,
    );
  });
});
