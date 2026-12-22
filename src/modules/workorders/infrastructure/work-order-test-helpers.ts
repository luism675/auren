import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { OrdenRecord } from "../domain/work-order";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "./in-memory-work-order-repository";

export const AHORA = new Date("2026-11-21T15:00:00.000Z");
export const reloj: Clock = { ahora: () => AHORA };
export const ADMIN: Actor = { id: "admin-1", rol: "ADMIN" };
export const TECNICO: Actor = { id: "tec-1", rol: "TECNICO" };

/** Solo para tests: repositorio con una orden por cada registro parcial, numeradas desde 1001. */
export async function crearRepoConOrdenes(
  parciales: Partial<OrdenRecord>[],
): Promise<InMemoryOrdenRepository> {
  const repo = new InMemoryOrdenRepository();
  for (const [indice, parcial] of parciales.entries()) {
    const base = OrdenServicio.crear({
      id: `o-${indice + 1}`,
      numero: 1001 + indice,
      clienteId: "c-1",
      sedeId: "s-1",
      servicioId: "srv-1",
      tecnicoId: "tec-1",
      fechaProgramada: AHORA,
      valorCotizado: 100000,
      observaciones: null,
      frecuenciaRefuerzoDias: 30,
      ahora: AHORA,
    });
    await repo.guardar(OrdenServicio.restaurar({ ...base.toRecord(), ...parcial }));
  }
  return repo;
}
