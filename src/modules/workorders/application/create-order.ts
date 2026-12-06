import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { parseFechaColombia } from "@/shared/domain/bogota-date";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { CrearOrdenDto, OrdenListaDto } from "../contracts";
import { OrdenServicio } from "../domain/work-order";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

export class CrearOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(dto: CrearOrdenDto, actor: Actor): Promise<OrdenListaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para crear órdenes de servicio");
    }

    const sedeMatch = await this.deps.clientes.obtenerSede(dto.sedeId);
    if (!sedeMatch || sedeMatch.cliente.id !== dto.clienteId) {
      throw new NotFoundError("El cliente o la sede seleccionada no existe");
    }

    const servicio = await this.deps.servicios.obtener(dto.servicioId);
    if (!servicio) {
      throw new NotFoundError("El servicio seleccionado no existe");
    }

    const tecnicoId = dto.tecnicoId.trim() ? dto.tecnicoId.trim() : null;
    if (tecnicoId) {
      const activo = await this.deps.usuarios.existeTecnicoActivo(tecnicoId);
      if (!activo) {
        throw new NotFoundError("El técnico seleccionado no existe");
      }
    }

    const ordenOrigenId = dto.ordenOrigenId?.trim() || null;
    if (ordenOrigenId) {
      const origen = await this.repo.buscarPorId(ordenOrigenId);
      if (!origen) {
        throw new NotFoundError("La orden de origen no existe");
      }
    }

    const brutoFecha = dto.fechaProgramada.trim();
    const fechaProgramada = brutoFecha ? parseFechaColombia(brutoFecha) : null;
    if (brutoFecha && !fechaProgramada) {
      throw new ValidationError("La fecha programada no es válida");
    }

    const orden = OrdenServicio.crear({
      id: this.ids.nuevo(),
      numero: await this.repo.siguienteNumero(),
      clienteId: dto.clienteId,
      sedeId: dto.sedeId,
      servicioId: dto.servicioId,
      tecnicoId,
      estadoInicial: dto.estadoInicial,
      fechaProgramada,
      valorCotizado: dto.valorCotizado,
      descuentoValor: dto.descuentoValor,
      cuponCodigo: dto.cuponCodigo,
      metodoPagoAcordado: dto.metodoPagoAcordado,
      estadoPago: dto.estadoPago,
      valorPagado: dto.valorPagado,
      observaciones: dto.observaciones,
      frecuenciaRefuerzoDias: servicio.frecuenciaRefuerzoDias,
      ordenOrigenId,
      ahora: this.clock.ahora(),
    });

    await this.repo.guardar(orden);
    return hidratarOrden(orden.toRecord(), this.deps);
  }
}
