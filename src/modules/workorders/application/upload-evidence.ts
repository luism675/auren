import type { UsuariosQuery } from "@/modules/identity";
import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { FileStorage } from "@/shared/application/file-storage";
import type { IdGenerator } from "@/shared/application/id-generator";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from "@/shared/domain/errors";
import type { EvidenciaDto, SubirEvidenciaDto } from "../contracts";
import { Evidencia } from "../domain/evidence";
import type { EvidenciaRepository } from "../domain/evidence-repository";
import type { OrdenRepository } from "../domain/work-order-repository";

/** Sube una foto de evidencia de campo para una orden de servicio con idempotencia por clientId. */
export class SubirEvidencia {
  constructor(
    private readonly ordenes: OrdenRepository,
    private readonly evidencias: EvidenciaRepository,
    private readonly usuarios: UsuariosQuery,
    private readonly storage: FileStorage,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(ordenId: string, dto: SubirEvidenciaDto, actor: Actor): Promise<EvidenciaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
      throw new ForbiddenError("No tienes permisos para subir evidencias");
    }

    const orden = await this.ordenes.buscarPorId(ordenId);
    if (!orden) {
      throw new NotFoundError("La orden de servicio no existe");
    }

    if (actor.rol === "TECNICO" && !orden.perteneceATecnico(actor.id)) {
      throw new ForbiddenError("No tienes permisos para subir evidencias a esta orden");
    }

    if (orden.estado === "CANCELADA") {
      throw new ValidationError("No puedes subir evidencias a una orden cancelada");
    }

    if (dto.clientId) {
      const existente = await this.evidencias.buscarPorId(dto.clientId);
      if (existente) {
        if (existente.ordenId !== orden.id) {
          throw new ConflictError("El identificador de evidencia ya pertenece a otra orden");
        }
        return this.aDto(existente);
      }
    }

    let ruta: string;
    try {
      ruta = await this.storage.guardarDataUrl("evidencias", dto.imagenDataUrl);
    } catch (error) {
      if (error instanceof Error && error.name === "StorageValidationError") {
        throw new ValidationError(error.message);
      }
      throw error;
    }

    const evidencia = Evidencia.crear({
      id: dto.clientId ?? this.ids.nuevo(),
      ordenId: orden.id,
      tipo: dto.tipo,
      ruta,
      subidaPorId: actor.id,
      ahora: this.clock.ahora(),
    });

    await this.evidencias.guardar(evidencia);
    return this.aDto(evidencia);
  }

  private async aDto(evidencia: Evidencia): Promise<EvidenciaDto> {
    const subidaPorNombre = evidencia.subidaPorId
      ? await this.usuarios.obtenerNombre(evidencia.subidaPorId)
      : null;

    return {
      id: evidencia.id,
      ordenId: evidencia.ordenId,
      tipo: evidencia.tipo,
      ruta: evidencia.ruta,
      subidaPorNombre,
      createdAt: evidencia.createdAt,
    };
  }
}
