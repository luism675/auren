import { describe, expect, it } from "vitest";
import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import { Cliente } from "../domain/customer";
import { InMemoryClienteRepository } from "../infrastructure/in-memory-customer-repository";
import { ListarUbicacionesClientes } from "./list-customer-locations";
import { ListarClientes } from "./list-customers";

const asesor: Actor = { id: "asesor-1", rol: "ASESOR" };
const pagina1 = { pagina: 1, porPagina: 25 };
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
      pagina1,
      asesor,
    );

    expect(res.items).toHaveLength(1);
    expect(res.items[0]?.id).toBe("c-2");
    expect(res.resumen).toEqual({
      total: 2,
      personas: 1,
      empresas: 1,
      conConsentimiento: 1,
    });

    const sinTildeMunicipio = await uc.ejecutar({ q: "itagui" }, pagina1, asesor);
    expect(sinTildeMunicipio.items.map((c) => c.id)).toEqual(["c-2"]);

    const sinTildeBarrio = await uc.ejecutar({ q: "belen" }, pagina1, asesor);
    expect(sinTildeBarrio.items.map((c) => c.id)).toEqual(["c-2"]);

    const porMunicipio = await uc.ejecutar(
      { municipio: "itagui" },
      pagina1,
      asesor,
    );
    expect(porMunicipio.items.map((c) => c.id)).toEqual(["c-2"]);
    const porMunicipioYBarrio = await uc.ejecutar(
      { municipio: "Itagüí", barrio: "belen" },
      pagina1,
      asesor,
    );
    expect(porMunicipioYBarrio.items.map((c) => c.id)).toEqual(["c-2"]);

    const combinacionInexistente = await uc.ejecutar(
      { municipio: "Envigado", barrio: "Belén" },
      pagina1,
      asesor,
    );
    expect(combinacionInexistente.items).toHaveLength(0);

    await expect(uc.ejecutar({}, pagina1, { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });

  async function conVarios(cantidad: number) {
    const repo = new InMemoryClienteRepository();
    for (let i = 1; i <= cantidad; i++) {
      const cliente = Cliente.crear({
        id: `c-${i}`,
        tipo: "PERSONA",
        nombre: `Ana ${"ABCDE"[i - 1]}`,
        apellido: "Muñoz",
        razonSocial: "",
        documento: "",
        telefono: `300 123 00${String(i).padStart(2, "0")}`,
        correo: "",
        codigoReferido: `COD${i}`,
        aceptaContacto: false,
        notas: "",
        ahora: new Date(ahora.getTime() + i * 1000),
        sedeInicial: {
          id: `s-${i}`,
          nombre: "Principal",
          direccion: `Calle ${i}`,
          barrio: "Centro",
          municipio: i % 2 ? "Itagüí" : "ITAGUI",
          linkMaps: "",
          tipoLugar: "",
          contactoNombre: "",
          contactoTelefono: "",
          notas: "",
        },
      });
      await repo.guardar(cliente);
    }
    return repo;
  }

  it("pagina del más reciente al más antiguo y conserva el total", async () => {
    const uc = new ListarClientes(await conVarios(5));
    const res = await uc.ejecutar({}, { pagina: 2, porPagina: 2 }, asesor);
    expect(res.items.map((c) => c.id)).toEqual(["c-3", "c-2"]);
    expect(res).toMatchObject({ total: 5, pagina: 2, porPagina: 2 });
  });

  it("fuera de rango devuelve una página vacía con el total real", async () => {
    const uc = new ListarClientes(await conVarios(3));
    const res = await uc.ejecutar({}, { pagina: 9, porPagina: 2 }, asesor);
    expect(res.items).toEqual([]);
    expect(res.total).toBe(3);
  });

  it("busca por nombre y apellido juntos y por dígitos del teléfono", async () => {
    const uc = new ListarClientes(await conVarios(3));
    const nombre = await uc.ejecutar({ q: "ana b munoz" }, pagina1, asesor);
    expect(nombre.items.map((c) => c.id)).toEqual(["c-2"]);
    const telefono = await uc.ejecutar({ q: "1230003" }, pagina1, asesor);
    expect(telefono.items.map((c) => c.id)).toEqual(["c-3"]);
  });

  it("cuenta ubicaciones sin distinguir tildes ni mayúsculas y exige rol", async () => {
    const uc = new ListarUbicacionesClientes(await conVarios(3));
    expect(await uc.ejecutar(asesor)).toEqual({
      municipios: [{ nombre: "Itagüí", clientes: 3 }],
      barrios: [{ nombre: "Centro", municipio: "Itagüí", clientes: 3 }],
    });
    await expect(uc.ejecutar({ id: "t", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });
});
