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
          barrio: "Belén",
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

    const sinTildeMunicipio = await uc.ejecutar({ q: "itagui" }, { id: "asesor-1", rol: "ASESOR" });
    expect(sinTildeMunicipio.items.map((c) => c.id)).toEqual(["c-2"]);

    const sinTildeBarrio = await uc.ejecutar({ q: "belen" }, { id: "asesor-1", rol: "ASESOR" });
    expect(sinTildeBarrio.items.map((c) => c.id)).toEqual(["c-2"]);

    const porMunicipio = await uc.ejecutar(
      { municipio: "itagui" },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(porMunicipio.items.map((c) => c.id)).toEqual(["c-2"]);
    expect(porMunicipio.ubicaciones.municipios).toEqual([
      { nombre: "Envigado", clientes: 1 },
      { nombre: "Itagüí", clientes: 1 },
    ]);
    expect(porMunicipio.ubicaciones.barrios).toEqual([
      { nombre: "Belén", municipio: "Itagüí", clientes: 1 },
    ]);

    const porMunicipioYBarrio = await uc.ejecutar(
      { municipio: "Itagüí", barrio: "belen" },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(porMunicipioYBarrio.items.map((c) => c.id)).toEqual(["c-2"]);

    const combinacionInexistente = await uc.ejecutar(
      { municipio: "Envigado", barrio: "Belén" },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(combinacionInexistente.items).toHaveLength(0);

    await expect(uc.ejecutar({}, { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });
});
