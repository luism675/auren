import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { aRango, type Paginacion } from "@/shared/application/pagination";
import { rangoDiaBogota } from "@/shared/domain/bogota-date";
import type { FiltrosOrdenes, OrdenesPaginadasResponse } from "../contracts";
import type { OrdenLecturaRepository } from "../domain/work-order-read-repository";
import { proyectarOrden } from "./hydrate-order";
import { construirCriterios } from "./order-criteria";

/** Lista una página de órdenes; una página fuera de rango llega vacía con el total real. */
export class ListarOrdenes {
  constructor(
    private readonly lectura: OrdenLecturaRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(
    { pagina, porPagina, ...filtros }: FiltrosOrdenes & Paginacion,
    actor: Actor,
  ): Promise<OrdenesPaginadasResponse> {
    const ahora = this.clock.ahora();
    const criterios = construirCriterios(filtros, actor, ahora);

    const [{ ordenes, total }, resumen] = await Promise.all([
      this.lectura.listarPagina(criterios, aRango({ pagina, porPagina })),
      this.lectura.resumir(criterios.visiblePara, rangoDiaBogota(ahora)),
    ]);

    return { items: ordenes.map(proyectarOrden), total, resumen, pagina, porPagina };
  }
}
