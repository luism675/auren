import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { Cliente } from "../domain/customer";
import { InMemoryClienteRepository } from "../infrastructure/in-memory-customer-repository";
import { ListarClientes } from "./list-customers";

const ahora = new Date("2026-11-21T10:00:00.000Z");

describe("ListarClientes", () => {
  it("filtra por tipo, consentimiento y búsqueda manteniendo resumen sin filtrar", async () => {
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
        ahora,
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
    await repo.guardar(
      Cliente.crear({
        id: "c-2",
        tipo: "EMPRESA",
        nombre: "Bodega Sur",
        apellido: "",
        razonSocial: "Bodega Sur S.A.S.",
        documento: "900123",
        telefono: "3005148899",
        correo: "",
        codigoReferido: "BODEG02",
        aceptaContacto: false,
        notas: "",
        ahora,
        sedeInicial: {
          id: "s-2",
          nombre: "Planta",
          direccion: "Carrera 42 # 72-110",
          barrio: "",
          municipio: "Itagüí",
          linkMaps: "",
          tipoLugar: "Bodega",
          contactoNombre: "",
          contactoTelefono: "",
          notas: "",
        },
      }),
    );

    const uc = new ListarClientes(repo);
    const res = await uc.ejecutar(
      { tipo: "EMPRESA", q: "Itagüí" },
      { id: "asesor-1", rol: "ASESOR" },
    );

    expect(res.items).toHaveLength(1);
    expect(res.items[0]?.id).toBe("c-2");
    expect(res.resumen).toEqual({
      total: 2,
      personas: 1,
      empresas: 1,
      conConsentimiento: 1,
    });

    await expect(uc.ejecutar({}, { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });
});
