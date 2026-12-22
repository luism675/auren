import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { rangoDiaBogota } from "@/shared/domain/bogota-date";
import type { FiltrosOrdenes, OrdenesListResponse } from "../contracts";
import type { OrdenLecturaRepository } from "../domain/work-order-read-repository";
import { proyectarOrden } from "./hydrate-order";
import { construirCriterios } from "./order-criteria";

/**
 * Lista TODAS las órdenes asignadas al actor. No se debe paginar ni recortar: la app
 * Android elimina de su base local las órdenes que no aparezcan en esta respuesta.
 */
export class ListarMisOrdenes {
  constructor(
    private readonly lectura: OrdenLecturaRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(
    filtros: Pick<FiltrosOrdenes, "estado" | "soloHoy">,
    actor: Actor,
  ): Promise<OrdenesListResponse> {
    const ahora = this.clock.ahora();
    const criterios = construirCriterios({ ...filtros, tecnicoId: actor.id }, actor, ahora);

    const [ordenes, resumen] = await Promise.all([
      this.lectura.listarCompleto(criterios),
      this.lectura.resumir(criterios.visiblePara, rangoDiaBogota(ahora)),
    ]);

    return { items: ordenes.map(proyectarOrden), total: ordenes.length, resumen };
  }
}
