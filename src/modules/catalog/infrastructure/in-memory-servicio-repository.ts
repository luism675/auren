import type { Servicio } from "../domain/servicio";
import type { ServicioRepository } from "../domain/servicio-repository";

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryServicioRepository implements ServicioRepository {
  private readonly items = new Map<string, Servicio>();

  async guardar(servicio: Servicio) {
    this.items.set(servicio.id, servicio);
  }
  async buscarPorId(id: string) {
    return this.items.get(id) ?? null;
  }
  async buscarPorNombre(nombre: string) {
    return [...this.items.values()].find((s) => s.toDto().nombre === nombre) ?? null;
  }
  async listar({ soloActivos }: { soloActivos: boolean }) {
    return [...this.items.values()].filter((s) => !soloActivos || s.toDto().activo);
  }
}
