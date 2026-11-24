import { Servicio, type ServicioSnapshot } from "../domain/service";
import type {
  CriteriosBusquedaServicios,
  ServicioRepository,
} from "../domain/service-repository";
import { filtrarServicios } from "./service-filters";

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryServicioRepository implements ServicioRepository {
  private readonly items = new Map<string, ServicioSnapshot>();

  async guardar(servicio: Servicio): Promise<void> {
    this.items.set(servicio.id, servicio.toDto());
  }

  async buscarPorId(id: string): Promise<Servicio | null> {
    const match = this.items.get(id);
    return match ? Servicio.restaurar(match) : null;
  }

  async buscarPorNombre(nombre: string): Promise<Servicio | null> {
    const normalizado = nombre.trim().toLowerCase();
    const match = [...this.items.values()].find(
      (item) => item.nombre.trim().toLowerCase() === normalizado,
    );
    return match ? Servicio.restaurar(match) : null;
  }

  async listar(filtros: CriteriosBusquedaServicios = {}): Promise<Servicio[]> {
    const filtrados = filtrarServicios(
      [...this.items.values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtrados.map((item) => Servicio.restaurar(item));
  }
}
