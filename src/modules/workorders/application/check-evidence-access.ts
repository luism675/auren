import type { Actor } from "@/shared/application/actor";
import type { EvidenciaRepository } from "../domain/evidence-repository";
import type { OrdenRepository } from "../domain/work-order-repository";

/** Decide si el actor puede ver el archivo de una evidencia; un técnico, solo los de sus órdenes. */
export class VerificarAccesoEvidencia {
  constructor(
    private readonly ordenes: OrdenRepository,
    private readonly evidencias: EvidenciaRepository,
  ) {}

  async ejecutar(ruta: string, actor: Actor): Promise<boolean> {
    if (actor.rol === "ADMIN" || actor.rol === "ASESOR") return true;
    if (actor.rol !== "TECNICO") return false;

    const evidencia = await this.evidencias.buscarPorRuta(ruta);
    if (!evidencia) return false;
    const orden = await this.ordenes.buscarPorId(evidencia.ordenId);
    return orden?.perteneceATecnico(actor.id) ?? false;
  }
}
