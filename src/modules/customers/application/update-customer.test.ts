import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { ActualizarClienteDto, ClienteResumenDto } from "../contracts";
import { InMemoryClienteRepository } from "../infrastructure/in-memory-customer-repository";
import { InMemoryCodigoReferidoGenerator } from "../infrastructure/in-memory-referral-code-generator";
import { CrearCliente } from "./create-customer";
import { ActualizarCliente } from "./update-customer";

const clock: Clock = { ahora: () => new Date("2026-11-22T15:00:00.000Z") };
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

async function preparar(aceptaContacto = true) {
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
      aceptaContacto,
      notas: "",
      sedeInicial: sedeBase,
    },
    asesor,
  );
  return { repo, ids, uc: new ActualizarCliente(repo, ids, clock), cliente };
}

function dtoDesde(
  cliente: ClienteResumenDto,
  cambios: Partial<ActualizarClienteDto> = {},
): ActualizarClienteDto {
  return {
    tipo: cliente.tipo,
    nombre: cliente.nombre,
    apellido: cliente.apellido ?? "",
    razonSocial: cliente.razonSocial ?? "",
    documento: cliente.documento ?? "",
    telefono: cliente.telefono,
    correo: cliente.correo ?? "",
    aceptaContacto: cliente.aceptaContacto,
    notas: cliente.notas ?? "",
    sedes: cliente.sedes.map((s) => ({
      id: s.id,
      nombre: s.nombre ?? "",
      direccion: s.direccion,
      barrio: s.barrio ?? "",
      municipio: s.municipio,
      linkMaps: s.linkMaps ?? "",
      tipoLugar: s.tipoLugar ?? "",
      areaM2: s.areaM2 ?? null,
      contactoNombre: s.contactoNombre ?? "",
      contactoTelefono: s.contactoTelefono ?? "",
      notas: s.notas ?? "",
      activa: s.activa,
    })),
    ...cambios,
  };
}

const sedeNueva = {
  ...sedeBase,
  nombre: "Sede norte",
  direccion: "Carrera 50 # 10-20",
  activa: true,
};

describe("ActualizarCliente", () => {
  it("rechaza TECNICO y cliente inexistente", async () => {
    const { uc, cliente } = await preparar();
    await expect(
      uc.ejecutar(cliente.id, dtoDesde(cliente), { id: "t", rol: "TECNICO" }),
    ).rejects.toBeInstanceOf(ForbiddenError);
    await expect(uc.ejecutar("nope", dtoDesde(cliente), asesor)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });

  it("actualiza datos y normaliza el teléfono", async () => {
    const { uc, cliente } = await preparar();
    const res = await uc.ejecutar(
      cliente.id,
      dtoDesde(cliente, { nombre: "Camila Andrea", telefono: "300 111 2222" }),
      asesor,
    );
    expect(res.nombre).toBe("Camila Andrea");
    expect(res.telefono).toBe("3001112222");
    expect(res.codigoReferido).toBe(cliente.codigoReferido);
  });

  it("registra y limpia consentimiento al cambiar aceptaContacto", async () => {
    const { uc, cliente } = await preparar(false);
    expect(cliente.consentimientoEn).toBeNull();
    const aceptado = await uc.ejecutar(
      cliente.id,
      dtoDesde(cliente, { aceptaContacto: true }),
      asesor,
    );
    expect(aceptado.consentimientoEn).toBe("2026-11-22T15:00:00.000Z");
    const revocado = await uc.ejecutar(
      cliente.id,
      dtoDesde(aceptado, { aceptaContacto: false }),
      asesor,
    );
    expect(revocado.consentimientoEn).toBeNull();
  });

  it("agrega una sede nueva con id generado", async () => {
    const { uc, cliente } = await preparar();
    const dto = dtoDesde(cliente);
    const res = await uc.ejecutar(cliente.id, { ...dto, sedes: [...dto.sedes, sedeNueva] }, asesor);
    expect(res.sedes).toHaveLength(2);
    expect(res.sedes[1]?.id).toBe("id-3");
    expect(res.sedes[1]?.nombre).toBe("Sede norte");
  });

  it("actualiza la dirección y área de una sede existente", async () => {
    const { uc, cliente } = await preparar();
    const dto = dtoDesde(cliente);
    const sedes = dto.sedes.map((s) => ({ ...s, direccion: "Avenida 80 # 30-40", areaM2: 220 }));
    const res = await uc.ejecutar(cliente.id, { ...dto, sedes }, asesor);
    expect(res.sedes[0]?.direccion).toBe("Avenida 80 # 30-40");
    expect(res.sedes[0]?.areaM2).toBe(220);
    expect(res.sedes[0]?.id).toBe(cliente.sedes[0]?.id);
  });

  it("desactiva una sede si queda otra activa", async () => {
    const { uc, cliente } = await preparar();
    const dto = dtoDesde(cliente);
    const sedes = [{ ...dto.sedes[0]!, activa: false }, sedeNueva];
    const res = await uc.ejecutar(cliente.id, { ...dto, sedes }, asesor);
    expect(res.sedes.map((s) => s.activa)).toEqual([false, true]);
  });

  it("rechaza dejar al cliente sin sedes activas y no persiste", async () => {
    const { uc, repo, cliente } = await preparar();
    const dto = dtoDesde(cliente);
    const sedes = dto.sedes.map((s) => ({ ...s, activa: false }));
    await expect(
      uc.ejecutar(cliente.id, { ...dto, nombre: "Otro", sedes }, asesor),
    ).rejects.toBeInstanceOf(ValidationError);
    const guardado = await repo.buscarPorId(cliente.id);
    expect(guardado?.toDto().nombre).toBe("Camila");
    expect(guardado?.toDto().sedes[0]?.activa).toBe(true);
  });

  it("rechaza una sede que no pertenece al cliente", async () => {
    const { uc, cliente } = await preparar();
    const dto = dtoDesde(cliente);
    await expect(
      uc.ejecutar(
        cliente.id,
        { ...dto, sedes: [...dto.sedes, { ...sedeNueva, id: "ajena" }] },
        asesor,
      ),
    ).rejects.toBeInstanceOf(ValidationError);
  });
});
