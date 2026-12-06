import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { DomainEvent, EventBus } from "@/shared/application/event-bus";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { FinalizarOrdenDto, OrdenListaDto } from "../contracts";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

export type OrdenFinalizadaEvent = DomainEvent<
  "OrdenFinalizada",
  {
    ordenId: string;
    ordenNumero: number;
    clienteId: string;
    valorCotizado: number | null;
  }
>;

/** Finaliza una orden en ejecución, calcula próxima visita y publica OrdenFinalizada. */
export class FinalizarOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
    private readonly clock: Clock,
    private readonly eventBus: EventBus,
  ) {}

  async ejecutar(id: string, dto: FinalizarOrdenDto, actor: Actor): Promise<OrdenListaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
      throw new ForbiddenError("No tienes permisos para finalizar órdenes");
    }

    const orden = await this.repo.buscarPorId(id);
    if (!orden) {
      throw new NotFoundError("La orden de servicio no existe");
    }

    if (actor.rol === "TECNICO" && !orden.perteneceATecnico(actor.id)) {
      throw new ForbiddenError("No tienes permisos para finalizar esta orden");
    }

    const servicio = await this.deps.servicios.obtener(orden.servicioId);
    const ahora = this.clock.ahora();
    orden.finalizar(dto.observacionFinal ?? null, servicio?.frecuenciaRefuerzoDias ?? null, ahora);

    await this.repo.guardar(orden);

    await this.eventBus.publish<OrdenFinalizadaEvent>({
      type: "OrdenFinalizada",
      occurredAt: ahora,
      payload: {
        ordenId: orden.id,
        ordenNumero: orden.numero,
        clienteId: orden.clienteId,
        valorCotizado: orden.totalFinal,
      },
    });

    return hidratarOrden(orden.toRecord(), this.deps);
  }
}
