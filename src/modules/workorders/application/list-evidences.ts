import type { UsuariosQuery } from "@/modules/identity";
import type { Actor } from "@/shared/application/actor";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { EvidenciaDto } from "../contracts";
import type { EvidenciaRepository } from "../domain/evidence-repository";
import type { OrdenRepository } from "../domain/work-order-repository";

/** Lista las evidencias fotográficas de una orden ordenadas cronológicamente. */
export class ListarEvidencias {
  constructor(
    private readonly ordenes: OrdenRepository,
    private readonly evidencias: EvidenciaRepository,
    private readonly usuarios: UsuariosQuery,
  ) {}

  async ejecutar(ordenId: string, actor: Actor): Promise<EvidenciaDto[]> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
      throw new ForbiddenError("No tienes permisos para consultar evidencias");
    }

    const orden = await this.ordenes.buscarPorId(ordenId);
    if (!orden) {
      throw new NotFoundError("La orden de servicio no existe");
    }

    if (actor.rol === "TECNICO" && !orden.perteneceATecnico(actor.id)) {
      throw new ForbiddenError("No tienes permisos para consultar evidencias de esta orden");
    }

    const lista = await this.evidencias.listarPorOrden(orden.id);
    const ordenadas = [...lista].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    const nombresCache = new Map<string, Promise<string | null>>();
    const obtenerNombre = (id: string | null) => {
      if (!id) return Promise.resolve(null);
      const cached = nombresCache.get(id);
      if (cached) return cached;
      const pendiente = this.usuarios.obtenerNombre(id);
      nombresCache.set(id, pendiente);
      return pendiente;
    };

    return Promise.all(
      ordenadas.map(async (ev) => ({
        id: ev.id,
        ordenId: ev.ordenId,
        tipo: ev.tipo,
        ruta: ev.ruta,
        subidaPorNombre: await obtenerNombre(ev.subidaPorId),
        createdAt: ev.createdAt,
      })),
    );
  }
}
