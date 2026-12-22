import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { aRango, type ListaPaginada, type Paginacion } from "@/shared/application/pagination";
import type { FiltrosSesiones, SesionActividadDto } from "../contracts";
import type { SesionActividadRepository } from "../domain/activity-session-repository";
import { exigirAdmin } from "./require-admin";

/** Lista una página de sesiones, de todos los usuarios o de uno. */
export class ListarSesionesActividad {
  constructor(
    private readonly repo: SesionActividadRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(
    filtros: FiltrosSesiones,
    paginacion: Paginacion,
    actor: Actor,
  ): Promise<ListaPaginada<SesionActividadDto>> {
    exigirAdmin(actor);
    const { items, total } = await this.repo.listarPagina(
      filtros,
      aRango(paginacion),
      this.clock.ahora(),
    );
    return { items: items.map((sesion) => sesion.toDto()), total, ...paginacion };
  }
}
