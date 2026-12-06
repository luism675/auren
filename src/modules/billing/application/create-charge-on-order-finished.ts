import type { OrdenFinalizadaEvent, OrdenesQuery } from "@/modules/workorders";
import type { IdGenerator } from "@/shared/application/id-generator";
import { Cobro } from "../domain/charge";
import type { CobroRepository } from "../domain/charge-repository";

/** Reacciona a OrdenFinalizada creando un cobro pendiente o sincronizado con pagos previos de forma idempotente. */
export class CrearCobroAlFinalizarOrden {
  constructor(
    private readonly repo: CobroRepository,
    private readonly ordenes: OrdenesQuery,
    private readonly ids: IdGenerator,
  ) {}

  async ejecutar(event: OrdenFinalizadaEvent): Promise<void> {
    const { ordenId, ordenNumero, valorCotizado } = event.payload;

    const existente = await this.repo.buscarPorOrdenId(ordenId);
    if (existente) return;

    const detalle = await this.ordenes.obtenerDetalle(ordenId);
    const valor = detalle?.totalFinal ?? valorCotizado;
    if (valor === null || valor <= 0) return;

    const cobro = Cobro.crearPendiente({
      id: this.ids.nuevo(),
      ordenId,
      ordenNumero,
      clienteNombre: detalle?.cliente.nombre ?? "Cliente",
      clienteTelefono: detalle?.cliente.telefono ?? "",
      servicioNombre: detalle?.servicio.nombre ?? "Servicio",
      fechaServicio: detalle?.fechaProgramada ?? event.occurredAt.toISOString(),
      valor,
    });

    if (
      detalle &&
      (detalle.estadoPago === "PARCIAL" || detalle.estadoPago === "PAGADO") &&
      detalle.valorPagado > 0 &&
      detalle.metodoPagoAcordado
    ) {
      cobro.registrarPagos(
        [
          {
            id: this.ids.nuevo(),
            monto: Math.min(valor, detalle.valorPagado),
            metodo: detalle.metodoPagoAcordado,
            referencia: null,
          },
        ],
        { pagadoEn: event.occurredAt },
      );
    }

    await this.repo.guardar(cobro);
  }
}
