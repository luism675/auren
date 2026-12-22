import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { DomainEvent, EventBus } from "@/shared/application/event-bus";
import type { TransactionRunner } from "@/shared/application/transaction-runner";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { FinalizarOrdenDto, OrdenListaDto } from "../contracts";
import type { OrdenServicio } from "../domain/work-order";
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

/** Finaliza una orden y publica OrdenFinalizada de forma atómica: sin cobro no hay orden completada. */
export class FinalizarOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
    private readonly clock: Clock,
    private readonly eventBus: EventBus,
    private readonly transaccion: TransactionRunner,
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
      // Un reintento repara órdenes completadas sin cobro; los suscriptores son idempotentes.
      const { finReal } = orden.toRecord();
      const finalizadaEn = finReal ? new Date(finReal) : this.clock.ahora();
      await this.transaccion.ejecutar(() => this.publicarFinalizada(orden, finalizadaEn));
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

    await this.transaccion.ejecutar(async () => {
      await this.repo.guardar(orden);
      await this.publicarFinalizada(orden, fechaFin);
    });

    return hidratarOrden(orden.toRecord(), this.deps);
  }

  private publicarFinalizada(orden: OrdenServicio, occurredAt: Date): Promise<void> {
    return this.eventBus.publish<OrdenFinalizadaEvent>({
      type: "OrdenFinalizada",
      occurredAt,
      payload: {
        ordenId: orden.id,
        ordenNumero: orden.numero,
        clienteId: orden.clienteId,
        valorCotizado: orden.totalFinal,
      },
    });
  }
}
