import { Evidencia, type EvidenciaRecord } from "../domain/evidence";
import type { EvidenciaRepository } from "../domain/evidence-repository";

/** Solo para tests. */
export class InMemoryEvidenciaRepository implements EvidenciaRepository {
  private readonly items = new Map<string, EvidenciaRecord>();

  async guardar(evidencia: Evidencia): Promise<void> {
    this.items.set(evidencia.id, evidencia.toRecord());
  }

  async buscarPorId(id: string): Promise<Evidencia | null> {
    const match = this.items.get(id);
    return match ? Evidencia.restaurar(match) : null;
  }

  async buscarPorRuta(ruta: string): Promise<Evidencia | null> {
    const match = [...this.items.values()].find((item) => item.ruta === ruta);
    return match ? Evidencia.restaurar(match) : null;
  }

  async listarPorOrden(ordenId: string): Promise<Evidencia[]> {
    return [...this.items.values()]
      .filter((item) => item.ordenId === ordenId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .map((record) => Evidencia.restaurar(record));
  }

  async eliminar(id: string): Promise<void> {
    this.items.delete(id);
  }
}
