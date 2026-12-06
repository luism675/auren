import type { Actor } from "@/shared/application/actor";
import type { FileStorage } from "@/shared/application/file-storage";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import {
  esImagenFacturaValida,
  type MovimientoCajaDto,
  type SubirFacturaDto,
} from "../contracts";
import type { CobroRepository } from "../domain/charge-repository";
import { aMovimientoCajaDto } from "./charge-mapper";

export class SubirFacturaFoto {
  constructor(
    private readonly repo: CobroRepository,
    private readonly storage?: FileStorage,
  ) {}

  async ejecutar(id: string, dto: SubirFacturaDto, actor: Actor): Promise<MovimientoCajaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para subir la factura");
    }

    const cobro = await this.repo.buscarPorIdentificador(id);
    if (!cobro) {
      throw new NotFoundError("No encontramos el cobro indicado");
    }

    if (cobro.estadoCaja === "COTIZADO") {
      throw new ValidationError("Aún no existe un cobro emitido para asignar factura");
    }

    const entradas =
      dto.facturas && dto.facturas.length > 0
        ? dto.facturas
        : dto.facturaRuta
          ? [dto.facturaRuta]
          : [];

    if (entradas.length === 0) {
      throw new ValidationError("Selecciona al menos una imagen de la factura");
    }

    const rutasFinales: string[] = [];
    for (const raw of entradas) {
      const limpia = raw.trim();
      if (!esImagenFacturaValida(limpia)) {
        throw new ValidationError(
          "Formato de imagen no válido (PNG, JPG, WebP, /api/uploads/facturas/... o https://...)",
        );
      }
      if (this.storage && limpia.startsWith("data:")) {
        try {
          rutasFinales.push(await this.storage.guardarDataUrl("facturas", limpia));
        } catch (error) {
          if (error instanceof Error && error.name === "StorageValidationError") {
            throw new ValidationError(error.message);
          }
          throw error;
        }
      } else {
        rutasFinales.push(limpia);
      }
    }

    cobro.agregarComprobantes(rutasFinales);
    await this.repo.guardar(cobro);
    return aMovimientoCajaDto(cobro.toDto());
  }
}