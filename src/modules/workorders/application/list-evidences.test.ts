import { describe, expect, it, vi } from "vitest";
import type { UsuariosQuery } from "@/modules/identity";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { Evidencia } from "../domain/evidence";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryEvidenciaRepository } from "../infrastructure/in-memory-evidence-repository";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { ListarEvidencias } from "./list-evidences";

const baseDate = new Date("2026-11-21T15:00:00.000Z");

describe("ListarEvidencias", () => {
  it("lista evidencias en orden cronológico ascendente e hidrata subidaPorNombre", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();

    await ordenes.guardar(
      OrdenServicio.crear({
        id: "ord-1",
        numero: 1001,
        clienteId: "cli-1",
        sedeId: "sede-1",
        servicioId: "srv-1",
        tecnicoId: "tec-1",
        fechaProgramada: baseDate,
        valorCotizado: 150000,
        observaciones: null,
        frecuenciaRefuerzoDias: 90,
        ahora: baseDate,
      }),
    );

    await evidencias.guardar(
      Evidencia.crear({
        id: "ev-2",
        ordenId: "ord-1",
        tipo: "DESPUES",
        ruta: "/api/uploads/evidencias/2.jpg",
        subidaPorId: "tec-1",
        ahora: new Date("2026-11-21T16:00:00.000Z"),
      }),
    );
    await evidencias.guardar(
      Evidencia.crear({
        id: "ev-1",
        ordenId: "ord-1",
        tipo: "ANTES",
        ruta: "/api/uploads/evidencias/1.jpg",
        subidaPorId: "tec-1",
        ahora: new Date("2026-11-21T15:10:00.000Z"),
      }),
    );
    await evidencias.guardar(
      Evidencia.crear({
        id: "ev-otra",
        ordenId: "ord-2",
        tipo: "OTRA",
        ruta: "/api/uploads/evidencias/3.jpg",
        subidaPorId: "tec-2",
        ahora: new Date("2026-11-21T15:05:00.000Z"),
      }),
    );

    const obtenerNombre = vi.fn(async (id: string) =>
      id === "tec-1" ? "Carlos Ramírez" : null,
    );
    const usuarios: UsuariosQuery = {
      async listarTecnicos() { return []; },
      obtenerNombre,
      async existeTecnicoActivo() { return true; },
    };

    const uc = new ListarEvidencias(ordenes, evidencias, usuarios);
    const res = await uc.ejecutar("ord-1", { id: "tec-1", rol: "TECNICO" });

    expect(res.map((e) => e.id)).toEqual(["ev-1", "ev-2"]);
    expect(res[0]).toMatchObject({
      tipo: "ANTES",
      ruta: "/api/uploads/evidencias/1.jpg",
      subidaPorNombre: "Carlos Ramírez",
    });
    expect(obtenerNombre).toHaveBeenCalledTimes(1);
  });

  it("bloquea TECNICO ajeno y lanza NotFoundError si la orden no existe", async () => {
    const ordenes = new InMemoryOrdenRepository();
    const evidencias = new InMemoryEvidenciaRepository();

    await ordenes.guardar(
      OrdenServicio.crear({
        id: "ord-1",
        numero: 1001,
        clienteId: "cli-1",
        sedeId: "sede-1",
        servicioId: "srv-1",
        tecnicoId: "tec-1",
        fechaProgramada: baseDate,
        valorCotizado: 150000,
        observaciones: null,
        frecuenciaRefuerzoDias: 90,
        ahora: baseDate,
      }),
    );

    const usuarios: UsuariosQuery = {
      async listarTecnicos() { return []; },
      async obtenerNombre() { return null; },
      async existeTecnicoActivo() { return true; },
    };

    const uc = new ListarEvidencias(ordenes, evidencias, usuarios);

    await expect(
      uc.ejecutar("ord-1", { id: "tec-2", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);
    await expect(
      uc.ejecutar("no-existe", { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);

    const resAdmin = await uc.ejecutar("ord-1", { id: "admin-1", rol: "ADMIN" });
    expect(resAdmin).toEqual([]);
  });
});
