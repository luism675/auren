import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { InMemoryClienteRepository } from "../infrastructure/in-memory-customer-repository";
import { InMemoryCodigoReferidoGenerator } from "../infrastructure/in-memory-referral-code-generator";
import { ArchivarCliente } from "./archive-customer";
import { CrearCliente } from "./create-customer";

const clock: Clock = { ahora: () => new Date("2026-11-23T18:00:00.000Z") };
const asesor = { id: "asesor-1", rol: "ASESOR" } as const;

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

async function preparar() {
  const repo = new InMemoryClienteRepository();
  let seq = 0;
  const ids: IdGenerator = { nuevo: () => `id-${++seq}` };
  const crear = new CrearCliente(repo, new InMemoryCodigoReferidoGenerator(), ids, {
    ahora: () => new Date("2026-11-21T10:00:00.000Z"),
  });
  const cliente = await crear.ejecutar(
    {
      tipo: "PERSONA",
      nombre: "Camila",
      apellido: "Salazar",
      razonSocial: "",
      documento: "1037612480",
      telefono: "314 672 3309",
      correo: "",
      aceptaContacto: true,
      notas: "",
      sedeInicial: sedeBase,
    },
    asesor,
  );
  return { repo, uc: new ArchivarCliente(repo, clock), cliente };
}

describe("ArchivarCliente", () => {
  it("rechaza el acceso a TECNICO", async () => {
    const { uc, cliente } = await preparar();
    await expect(uc.ejecutar(cliente.id, { id: "tec-1", rol: "TECNICO" })).rejects.toBeInstanceOf(
      ForbiddenError,
    );
  });

  it("lanza NotFoundError si el cliente no existe", async () => {
    const { uc } = await preparar();
    await expect(uc.ejecutar("inexistente", asesor)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("archiva el cliente, lo oculta de consultas y rechaza re-archivarlo", async () => {
    const { repo, uc, cliente } = await preparar();

    await uc.ejecutar(cliente.id, { id: "admin-1", rol: "ADMIN" });

    expect(await repo.buscarPorId(cliente.id)).toBeNull();
    expect(await repo.listarTodos()).toHaveLength(0);
    expect(await repo.existePorTelefono(cliente.telefono)).toBe(false);
    await expect(uc.ejecutar(cliente.id, asesor)).rejects.toBeInstanceOf(NotFoundError);
  });

  it("conserva la resolución por sedeId para historial de órdenes", async () => {
    const { repo, uc, cliente } = await preparar();
    const sedeId = cliente.sedes[0]!.id;

    await uc.ejecutar(cliente.id, asesor);

    const match = await repo.buscarPorSedeId(sedeId);
    expect(match).not.toBeNull();
    expect(match?.cliente.id).toBe(cliente.id);
    expect(match?.cliente.estaArchivado()).toBe(true);
    expect(match?.sede.id).toBe(sedeId);
  });
});
