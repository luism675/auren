import type { Actor } from "@/shared/application/actor";
import { aRango, type ListaPaginada, type Paginacion } from "@/shared/application/pagination";
import type { FiltrosLogs, LogAuditoriaDto } from "../contracts";
import type { LogAuditoriaRepository } from "../domain/audit-log-repository";
import { exigirAdmin } from "./require-admin";

/** Lista una página del registro de cambios. */
export class ListarLogsAuditoria {
  constructor(private readonly repo: LogAuditoriaRepository) {}

  async ejecutar(
    filtros: FiltrosLogs,
    paginacion: Paginacion,
    actor: Actor,
  ): Promise<ListaPaginada<LogAuditoriaDto>> {
    exigirAdmin(actor);
    const { items, total } = await this.repo.listarPagina(filtros, aRango(paginacion));
    return { items: items.map((log) => log.toDto()), total, ...paginacion };
  }
}
