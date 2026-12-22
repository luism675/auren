import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { Cliente } from "../domain/customer";
import { InMemoryClienteRepository } from "../infrastructure/in-memory-customer-repository";
import { VerificarTelefonoCliente } from "./check-customer-phone";

const asesor = { id: "a-1", rol: "ASESOR" } as const;

async function preparar() {
  const repo = new InMemoryClienteRepository();
  await repo.guardar(
    Cliente.crear({
      id: "c-1",
      tipo: "PERSONA",
      nombre: "Ana",
      apellido: "",
      razonSocial: "",
      documento: "",
      telefono: "314 672 3309",
      correo: "",
      codigoReferido: "ANA01",
      aceptaContacto: false,
      notas: "",
      ahora: new Date("2026-11-21T10:00:00.000Z"),
      sedeInicial: {
        id: "s-1",
        nombre: "Casa",
        direccion: "Calle 1",
        barrio: "",
        municipio: "Envigado",
        linkMaps: "",
        tipoLugar: "",
        contactoNombre: "",
        contactoTelefono: "",
        notas: "",
      },
    }),
  );
  return new VerificarTelefonoCliente(repo);
}

describe("VerificarTelefonoCliente", () => {
  it("compara solo los dígitos", async () => {
    const uc = await preparar();
    expect(await uc.ejecutar("(314) 672-3309", undefined, asesor)).toEqual({ duplicado: true });
    expect(await uc.ejecutar("3146723300", undefined, asesor)).toEqual({ duplicado: false });
  });

  it("excluye al propio cliente al editar", async () => {
    const uc = await preparar();
    expect(await uc.ejecutar("3146723309", "c-1", asesor)).toEqual({ duplicado: false });
    expect(await uc.ejecutar("3146723309", "c-2", asesor)).toEqual({ duplicado: true });
  });

  it("rechaza al técnico", async () => {
    const uc = await preparar();
    await expect(
      uc.ejecutar("3146723309", undefined, { id: "t", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);
  });
});
