import { Servicio, type ServicioSnapshot } from "../domain/service";
import type {
  CriteriosBusquedaServicios,
  ServicioRepository,
} from "../domain/service-repository";
import { filtrarServicios } from "./service-filters";
import { SEED_SERVICIOS } from "./service-seed";

const globalStore = globalThis as unknown as {
  __aurenServiciosRepoV2?: Map<string, ServicioSnapshot>;
};

function getStore(): Map<string, ServicioSnapshot> {
  if (!globalStore.__aurenServiciosRepoV2) {
    globalStore.__aurenServiciosRepoV2 = new Map(
      SEED_SERVICIOS.map((s) => [s.id, { ...s }] as const),
    );
  }
  return globalStore.__aurenServiciosRepoV2;
}

/** Adaptador de demostración: mismo puerto que el repositorio de Prisma. */
export class MockServicioRepository implements ServicioRepository {
  async guardar(servicio: Servicio): Promise<void> {
    getStore().set(servicio.id, servicio.toDto());
  }

  async buscarPorId(id: string): Promise<Servicio | null> {
    const match = getStore().get(id);
    return match ? Servicio.restaurar(match) : null;
  }

  async buscarPorNombre(nombre: string): Promise<Servicio | null> {
    const normalizado = nombre.trim().toLowerCase();
    const match = [...getStore().values()].find(
      (item) => item.nombre.trim().toLowerCase() === normalizado,
    );
    return match ? Servicio.restaurar(match) : null;
  }

  async listar(filtros: CriteriosBusquedaServicios = {}): Promise<Servicio[]> {
    const filtrados = filtrarServicios(
      [...getStore().values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtrados.map((item) => Servicio.restaurar(item));
  }
}
