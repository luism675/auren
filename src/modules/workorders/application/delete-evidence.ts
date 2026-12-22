import type { Actor } from "@/shared/application/actor";
import type { FileStorage } from "@/shared/application/file-storage";
import { ConflictError, ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { TipoEvidenciaDominio } from "../domain/evidence";
import type { EvidenciaRepository } from "../domain/evidence-repository";
import type { OrdenRepository } from "../domain/work-order-repository";

export interface EvidenciaEliminadaResult {
  id: string;
  ordenId: string;
  tipo: TipoEvidenciaDominio;
  ruta: string;
}

/** Elimina una evidencia de una orden de servicio y limpia su archivo en almacenamiento. */
export class EliminarEvidencia {
  constructor(
    private readonly ordenes: OrdenRepository,
    private readonly evidencias: EvidenciaRepository,
    private readonly storage: FileStorage,
  ) {}

  async ejecutar(
    ordenId: string,
    evidenciaId: string,
    actor: Actor,
  ): Promise<EvidenciaEliminadaResult> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
      throw new ForbiddenError("No tienes permisos para eliminar evidencias");
    }

    const orden = await this.ordenes.buscarPorId(ordenId);
    if (!orden) {
      throw new NotFoundError("La orden de servicio no existe");
    }

    if (actor.rol === "TECNICO" && !orden.perteneceATecnico(actor.id)) {
      throw new ForbiddenError("No tienes permisos para eliminar evidencias de esta orden");
    }

    if (orden.estado === "CANCELADA") {
      throw new ConflictError("No puedes eliminar evidencias de una orden cancelada");
    }

    const evidencia = await this.evidencias.buscarPorId(evidenciaId);
    if (!evidencia || evidencia.ordenId !== orden.id) {
      throw new NotFoundError("Evidencia no encontrada");
    }

    await this.evidencias.eliminar(evidencia.id);
    await this.storage.eliminar(evidencia.ruta).catch(() => undefined);

    return {
      id: evidencia.id,
      ordenId: orden.id,
      tipo: evidencia.tipo,
      ruta: evidencia.ruta,
    };
  }
}
