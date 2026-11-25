import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ForbiddenError, ValidationError } from "@/shared/domain/errors";
import { InMemoryClienteRepository } from "../infrastructure/in-memory-customer-repository";
import { InMemoryCodigoReferidoGenerator } from "../infrastructure/in-memory-referral-code-generator";
import { CrearCliente } from "./create-customer";

const clock: Clock = { ahora: () => new Date("2026-11-21T10:00:00.000Z") };

function makeIds(): IdGenerator {
  let seq = 0;
  return { nuevo: () => `id-${++seq}` };
}

const sedeBase = {
  nombre: "",
  direccion: "Calle 10 # 20-30",
  barrio: "Poblado",
  municipio: "Medellín",
  linkMaps: "",
  tipoLugar: "Casa",
  areaM2: null,
  contactoNombre: "",
  contactoTelefono: "",
  notas: "",
};

describe("CrearCliente", () => {
  it("crea PERSONA con consentimiento Ley 1581 y sede inicial por defecto", async () => {
    const repo = new InMemoryClienteRepository();
    const uc = new CrearCliente(repo, new InMemoryCodigoReferidoGenerator(), makeIds(), clock);

    const res = await uc.ejecutar(
      {
        tipo: "PERSONA",
        nombre: "Camila",
        apellido: "Salazar",
        razonSocial: "Ignorado en persona",
        documento: "1037612480",
        telefono: "314 672 3309",
        correo: "camila@gmail.com",
        aceptaContacto: true,
        notas: "",
        sedeInicial: sedeBase,
      },
      { id: "asesor-1", rol: "ASESOR" },
    );

    expect(res.telefono).toBe("3146723309");
    expect(res.apellido).toBe("Salazar");
    expect(res.razonSocial).toBeNull();
    expect(res.consentimientoEn).toBe("2026-11-21T10:00:00.000Z");
    expect(res.codigoReferido).toBe("CAMIL01");
    expect(res.sedes[0]?.nombre).toBe("Sede principal");
  });

  it("omite consentimientoEn cuando aceptaContacto es false y rechaza TECNICO", async () => {
    const repo = new InMemoryClienteRepository();
    const uc = new CrearCliente(repo, new InMemoryCodigoReferidoGenerator(), makeIds(), clock);

    const empresa = await uc.ejecutar(
      {
        tipo: "EMPRESA",
        nombre: "Restaurante La Fogata",
        apellido: "Ignorado",
        razonSocial: "Inversiones La Fogata S.A.S.",
        documento: "901458210-3",
        telefono: "3005148899",
        correo: "",
        aceptaContacto: false,
        notas: "",
        sedeInicial: { ...sedeBase, nombre: "Sede Norte" },
      },
      { id: "admin-1", rol: "ADMIN" },
    );

    expect(empresa.apellido).toBeNull();
    expect(empresa.razonSocial).toBe("Inversiones La Fogata S.A.S.");
    expect(empresa.consentimientoEn).toBeNull();
    expect(empresa.sedes[0]?.nombre).toBe("Sede Norte");

    await expect(
      uc.ejecutar(
        {
          tipo: "PERSONA",
          nombre: "Otro",
          apellido: "Cliente",
          razonSocial: "",
          documento: "",
          telefono: "3001112233",
          correo: "",
          aceptaContacto: false,
          notas: "",
          sedeInicial: sedeBase,
        },
        { id: "tec-1", rol: "TECNICO" },
      ),
    ).rejects.toThrow(ForbiddenError);
  });

  it("normaliza municipio y barrio al catálogo canónico y rechaza municipios inválidos", async () => {
    const repo = new InMemoryClienteRepository();
    const uc = new CrearCliente(repo, new InMemoryCodigoReferidoGenerator(), makeIds(), clock);

    const res = await uc.ejecutar(
      {
        tipo: "PERSONA",
        nombre: "Mateo",
        apellido: "Gómez",
        razonSocial: "",
        documento: "",
        telefono: "3012223344",
        correo: "",
        aceptaContacto: true,
        notas: "",
        sedeInicial: {
          ...sedeBase,
          municipio: "  medellin ",
          barrio: "  belen  ",
        },
      },
      { id: "asesor-1", rol: "ASESOR" },
    );

    expect(res.sedes[0]?.municipio).toBe("Medellín");
    expect(res.sedes[0]?.barrio).toBe("Belén");

    const donMatias = await uc.ejecutar(
      {
        tipo: "PERSONA",
        nombre: "Sofía",
        apellido: "Restrepo",
        razonSocial: "",
        documento: "",
        telefono: "3015556677",
        correo: "",
        aceptaContacto: true,
        notas: "",
        sedeInicial: {
          ...sedeBase,
          municipio: "Don Matías",
          barrio: "",
        },
      },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(donMatias.sedes[0]?.municipio).toBe("Donmatías");

    const corregimiento = await uc.ejecutar(
      {
        tipo: "PERSONA",
        nombre: "Andrés",
        apellido: "Mesa",
        razonSocial: "",
        documento: "",
        telefono: "3017778899",
        correo: "",
        aceptaContacto: true,
        notas: "",
        sedeInicial: {
          ...sedeBase,
          municipio: "San Antonio de Prado",
          barrio: "",
        },
      },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(corregimiento.sedes[0]?.municipio).toBe("Medellín");
    expect(corregimiento.sedes[0]?.barrio).toBe("San Antonio de Prado");

    const barrioCorregimiento = await uc.ejecutar(
      {
        tipo: "PERSONA",
        nombre: "Paula",
        apellido: "Vélez",
        razonSocial: "",
        documento: "",
        telefono: "3018889900",
        correo: "",
        aceptaContacto: true,
        notas: "",
        sedeInicial: {
          ...sedeBase,
          municipio: "Medellín",
          barrio: "san antonio de prado",
        },
      },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(barrioCorregimiento.sedes[0]?.municipio).toBe("Medellín");
    expect(barrioCorregimiento.sedes[0]?.barrio).toBe("San Antonio de Prado");

    const conArea = await uc.ejecutar(
      {
        tipo: "PERSONA",
        nombre: "Carlos",
        apellido: "Mesa",
        razonSocial: "",
        documento: "",
        telefono: "3019991122",
        correo: "",
        aceptaContacto: true,
        notas: "",
        sedeInicial: { ...sedeBase, areaM2: 145 },
      },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(conArea.sedes[0]?.areaM2).toBe(145);

    await expect(
      uc.ejecutar(
        {
          tipo: "PERSONA",
          nombre: "Area Invalida",
          apellido: "Ríos",
          razonSocial: "",
          documento: "",
          telefono: "3019991133",
          correo: "",
          aceptaContacto: true,
          notas: "",
          sedeInicial: { ...sedeBase, areaM2: 0 },
        },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toBeInstanceOf(ValidationError);

    await expect(
      uc.ejecutar(
        {
          tipo: "PERSONA",
          nombre: "Area Decimal",
          apellido: "Ríos",
          razonSocial: "",
          documento: "",
          telefono: "3019991144",
          correo: "",
          aceptaContacto: true,
          notas: "",
          sedeInicial: { ...sedeBase, areaM2: 45.5 },
        },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toBeInstanceOf(ValidationError);

    await expect(
      uc.ejecutar(
        {
          tipo: "PERSONA",
          nombre: "Laura",
          apellido: "Ríos",
          razonSocial: "",
          documento: "",
          telefono: "3019998877",
          correo: "",
          aceptaContacto: true,
          notas: "",
          sedeInicial: {
            ...sedeBase,
            municipio: "Ciudad Inventada",
          },
        },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});
