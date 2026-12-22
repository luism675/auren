import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { DomainEvent, EventBus } from "@/shared/application/event-bus";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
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

    if (orden.estado === "COMPLETADA") {
      return hidratarOrden(orden.toRecord(), this.deps);
    }

    const fechaFin = dto.ocurridoEn ? new Date(dto.ocurridoEn) : this.clock.ahora();
    if (Number.isNaN(fechaFin.getTime())) {
      throw new ValidationError("Ingresa una fecha y hora válida");
    }

    const servicio = await this.deps.servicios.obtener(orden.servicioId);
    orden.finalizar(
      dto.observacionFinal ?? null,
      servicio?.frecuenciaRefuerzoDias ?? null,
      fechaFin,
      dto.ubicacion ?? null,
      dto.notaPago ?? null,
    );

    await this.repo.guardar(orden);

    await this.eventBus.publish<OrdenFinalizadaEvent>({
      type: "OrdenFinalizada",
      occurredAt: fechaFin,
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
