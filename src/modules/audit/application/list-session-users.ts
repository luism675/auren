import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { aRango, type ListaPaginada, type Paginacion } from "@/shared/application/pagination";
import type { FiltrosSesiones, UsuarioSesionesDto } from "../contracts";
import type { SesionActividadRepository } from "../domain/activity-session-repository";
import { exigirAdmin } from "./require-admin";

/** Lista una página de usuarios con el resumen de sus sesiones. */
export class ListarUsuariosConSesiones {
  constructor(
    private readonly repo: SesionActividadRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(
    filtros: FiltrosSesiones,
    paginacion: Paginacion,
    actor: Actor,
  ): Promise<ListaPaginada<UsuarioSesionesDto>> {
    exigirAdmin(actor);
    const { items, total } = await this.repo.listarUsuariosPagina(
      filtros,
      aRango(paginacion),
      this.clock.ahora(),
    );
    return {
      items: items.map(({ ultimaSesion, ...resumen }) => {
        const sesion = ultimaSesion.toDto();
        return {
          usuarioId: sesion.usuarioId,
          usuarioNombre: sesion.usuarioNombre,
          usuarioEmail: sesion.usuarioEmail,
          usuarioRol: sesion.usuarioRol,
          ...resumen,
          ultimaSesion: sesion,
        };
      }),
      total,
      ...paginacion,
    };
  }
}
