import type { Actor } from "@/shared/application/actor";
import { parseFechaColombia } from "@/shared/domain/bogota-date";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { ActualizarOrdenDto, OrdenListaDto } from "../contracts";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

/** Actualiza técnico, fecha, cotización, descuento, pago y observaciones de una orden abierta. */
export class ActualizarOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
  ) {}

  async ejecutar(id: string, dto: ActualizarOrdenDto, actor: Actor): Promise<OrdenListaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para actualizar órdenes de servicio");
    }

    const orden = await this.repo.buscarPorId(id);
    if (!orden) {
      throw new NotFoundError("La orden de servicio no existe");
    }

    const tecnicoId = dto.tecnicoId.trim() ? dto.tecnicoId.trim() : null;
    if (tecnicoId) {
      const nombreTecnico = await this.deps.usuarios.obtenerNombre(tecnicoId);
      if (!nombreTecnico) {
        throw new NotFoundError("El técnico seleccionado no existe");
      }
    }

    const brutoFecha = dto.fechaProgramada.trim();
    const fechaProgramada = brutoFecha ? parseFechaColombia(brutoFecha) : null;
    if (brutoFecha && !fechaProgramada) {
      throw new ValidationError("La fecha programada no es válida");
    }

    const servicio = await this.deps.servicios.obtener(orden.servicioId);

    orden.actualizarDatos({
      tecnicoId,
      fechaProgramada,
      valorCotizado: dto.valorCotizado,
      descuentoValor: dto.descuentoValor,
      cuponCodigo: dto.cuponCodigo,
      metodoPagoAcordado: dto.metodoPagoAcordado,
      estadoPago: dto.estadoPago,
      valorPagado: dto.valorPagado,
      observaciones: dto.observaciones,
      frecuenciaRefuerzoDias: servicio?.frecuenciaRefuerzoDias ?? null,
    });

    await this.repo.guardar(orden);
    return hidratarOrden(orden.toRecord(), this.deps);
  }
}
