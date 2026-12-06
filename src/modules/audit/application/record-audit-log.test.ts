import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ValidationError } from "@/shared/domain/errors";
import { InMemoryLogAuditoriaRepository } from "../infrastructure/in-memory-audit-repository";
import { RegistrarAuditoria } from "./record-audit-log";

const fixedClock: Clock = {
  ahora: () => new Date("2026-11-25T18:00:00.000Z"),
};

const fixedIds: IdGenerator = {
  nuevo: () => "audit-log-1",
};

describe("RegistrarAuditoria", () => {
  it("persiste el evento de auditoría con timestamp e identificador generado", async () => {
    const repo = new InMemoryLogAuditoriaRepository();
    const useCase = new RegistrarAuditoria(repo, fixedIds, fixedClock);

    const dto = await useCase.ejecutar({
      usuarioId: "user-1",
      usuarioNombre: "Carolina Mejía",
      usuarioRol: "ADMIN",
      accion: "CREAR",
      modulo: "clientes",
      entidadTipo: "Cliente",
      entidadId: "cli-1",
      entidadEtiqueta: "Hotel El Prado",
      resumen: "Creó el cliente Hotel El Prado",
      antes: null,
      despues: { nombre: "Hotel El Prado", municipio: "Medellín" },
      ip: "181.53.112.48",
    });

    expect(dto.id).toBe("audit-log-1");
    expect(dto.fechaEn).toBe("2026-11-25T18:00:00.000Z");
    expect(dto.despues).toEqual({ nombre: "Hotel El Prado", municipio: "Medellín" });

    const guardados = await repo.listar();
    expect(guardados).toHaveLength(1);
    expect(guardados[0]?.toDto().entidadEtiqueta).toBe("Hotel El Prado");
  });

  it("usa respaldo legible cuando no se informa usuarioNombre o IP", async () => {
    const repo = new InMemoryLogAuditoriaRepository();
    const useCase = new RegistrarAuditoria(repo, fixedIds, fixedClock);

    const dto = await useCase.ejecutar({
      usuarioId: "user-2",
      usuarioRol: "ASESOR",
      accion: "ACTUALIZAR",
      modulo: "ordenes",
      entidadTipo: "OrdenServicio",
      entidadId: "ord-9",
      entidadEtiqueta: "OS-2026-0009",
      resumen: "Actualizó la orden OS-2026-0009",
      ip: "   ",
    });

    expect(dto.usuarioNombre).toBe("Usuario");
    expect(dto.ip).toBe("127.0.0.1");
  });

  it("falla con ValidationError si falta resumen o etiqueta de entidad", async () => {
    const repo = new InMemoryLogAuditoriaRepository();
    const useCase = new RegistrarAuditoria(repo, fixedIds, fixedClock);

    await expect(
      useCase.ejecutar({
        usuarioId: "user-1",
        usuarioRol: "ADMIN",
        accion: "ELIMINAR",
        modulo: "clientes",
        entidadTipo: "Cliente",
        entidadId: "cli-1",
        entidadEtiqueta: "",
        resumen: "Archivó cliente",
        ip: "127.0.0.1",
      }),
    ).rejects.toBeInstanceOf(ValidationError);
  });

  it("acota textos sobredimensionados sin descartar el evento de auditoría", async () => {
    const repo = new InMemoryLogAuditoriaRepository();
    const useCase = new RegistrarAuditoria(repo, fixedIds, fixedClock);

    const dto = await useCase.ejecutar({
      usuarioId: "user-1",
      usuarioNombre: "A".repeat(300),
      usuarioRol: "ADMIN",
      accion: "ACTUALIZAR",
      modulo: "clientes",
      entidadTipo: "Cliente",
      entidadId: "cli-1",
      entidadEtiqueta: "E".repeat(400),
      resumen: "R".repeat(800),
      ip: "1".repeat(120),
    });

    expect(dto.usuarioNombre.length).toBe(160);
    expect(dto.entidadEtiqueta.length).toBe(200);
    expect(dto.resumen.length).toBe(500);
    expect(dto.ip.length).toBe(64);
    expect(dto.resumen.endsWith("…")).toBe(true);
  });

  it("permite registrar eventos en los módulos configuracion, retencion y portal", async () => {
    const repo = new InMemoryLogAuditoriaRepository();
    let seq = 0;
    const seqIds: IdGenerator = {
      nuevo: () => `audit-mod-${++seq}`,
    };
    const useCase = new RegistrarAuditoria(repo, seqIds, fixedClock);

    const modulos = ["configuracion", "retencion", "portal"] as const;
    for (const modulo of modulos) {
      const dto = await useCase.ejecutar({
        usuarioId: "user-1",
        usuarioNombre: "Carolina Mejía",
        usuarioRol: "ADMIN",
        accion: "ACTUALIZAR",
        modulo,
        entidadTipo: "Configuracion",
        entidadId: `ent-${modulo}`,
        entidadEtiqueta: `Registro ${modulo}`,
        resumen: `Actualizó registro en ${modulo}`,
        ip: "127.0.0.1",
      });
      expect(dto.modulo).toBe(modulo);
    }

    const guardados = await repo.listar();
    expect(guardados.map((l) => l.toDto().modulo).sort()).toEqual([
      "configuracion",
      "portal",
      "retencion",
    ]);
  });
});
