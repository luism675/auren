import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ForbiddenError } from "@/shared/domain/errors";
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
  contactoNombre: "",
  contactoTelefono: "",
  notas: "",
};

describe("CrearCliente", () => {
  it("crea PERSONA con consentimiento Ley 1581 y sede inicial por defecto", async () => {
    const repo = new InMemoryClienteRepository();
    const uc = new CrearCliente(
      repo,
      new InMemoryCodigoReferidoGenerator(),
      makeIds(),
      clock,
    );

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
    const uc = new CrearCliente(
      repo,
      new InMemoryCodigoReferidoGenerator(),
      makeIds(),
      clock,
    );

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
});
