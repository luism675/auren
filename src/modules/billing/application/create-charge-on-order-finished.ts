import type { OrdenFinalizadaEvent, OrdenesQuery } from "@/modules/workorders";
import type { IdGenerator } from "@/shared/application/id-generator";
import { Cobro } from "../domain/charge";
import type { CobroRepository } from "../domain/charge-repository";

/** Reacciona a OrdenFinalizada creando un cobro pendiente de forma idempotente. */
export class CrearCobroAlFinalizarOrden {
  constructor(
    private readonly repo: CobroRepository,
    private readonly ordenes: OrdenesQuery,
    private readonly ids: IdGenerator,
  ) {}

  async ejecutar(event: OrdenFinalizadaEvent): Promise<void> {
    const { ordenId, ordenNumero, valorCotizado } = event.payload;
    if (valorCotizado === null || valorCotizado <= 0) return;

    const existente = await this.repo.buscarPorOrdenId(ordenId);
    if (existente) return;

    const detalle = await this.ordenes.obtenerDetalle(ordenId);
    const cobro = Cobro.crearPendiente({
      id: this.ids.nuevo(),
      ordenId,
      ordenNumero,
      clienteNombre: detalle?.cliente.nombre ?? "Cliente",
      clienteTelefono: detalle?.cliente.telefono ?? "",
      servicioNombre: detalle?.servicio.nombre ?? "Servicio",
      fechaServicio: detalle?.fechaProgramada ?? event.occurredAt.toISOString(),
      valor: valorCotizado,
    });

    await this.repo.guardar(cobro);
  }
}
