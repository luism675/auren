import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { parseFechaColombia } from "@/shared/domain/bogota-date";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { MovimientoCajaDto, RegistrarPagoDto } from "../contracts";
import type { CobroRepository } from "../domain/charge-repository";
import { aMovimientoCajaDto } from "./charge-mapper";

export class RegistrarPago {
  constructor(
    private readonly repo: CobroRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(id: string, dto: RegistrarPagoDto, actor: Actor): Promise<MovimientoCajaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para registrar pagos");
    }

    const cobro = await this.repo.buscarPorIdentificador(id);
    if (!cobro) {
      throw new NotFoundError("No encontramos el cobro indicado");
    }

    const brutoFecha = dto.pagadoEn.trim();
    const pagadoEn = brutoFecha ? parseFechaColombia(brutoFecha) : this.clock.ahora();
    if (!pagadoEn) {
      throw new ValidationError("La fecha de pago no es válida");
    }

    cobro.registrarPago({
      monto: dto.monto,
      metodo: dto.metodo,
      referencia: dto.referencia,
      numeroFactura: dto.numeroFactura,
      pagadoEn,
    });

    await this.repo.guardar(cobro);
    return aMovimientoCajaDto(cobro.toDto());
  }
}
