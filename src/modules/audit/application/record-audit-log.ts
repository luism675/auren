import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { LogAuditoriaDto } from "../contracts";
import { LogAuditoria } from "../domain/audit-log";
import type { LogAuditoriaRepository } from "../domain/audit-log-repository";
import type {
  AccionAuditoriaDominio,
  ModuloAuditoriaDominio,
  RolAuditoria,
  ValorAuditoriaDominio,
} from "../domain/audit-types";

export interface RegistrarAuditoriaInput {
  usuarioId: string;
  usuarioNombre?: string;
  usuarioRol: RolAuditoria;
  accion: AccionAuditoriaDominio;
  modulo: ModuloAuditoriaDominio;
  entidadTipo: string;
  entidadId: string;
  entidadEtiqueta: string;
  resumen: string;
  antes?: Record<string, ValorAuditoriaDominio> | null;
  despues?: Record<string, ValorAuditoriaDominio> | null;
  ip: string;
}

/** Caso de uso para persistir un evento de auditoría de negocio o sesión. */
export class RegistrarAuditoria {
  constructor(
    private readonly logsRepo: LogAuditoriaRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(input: RegistrarAuditoriaInput): Promise<LogAuditoriaDto> {
    const log = LogAuditoria.crear({
      id: this.ids.nuevo(),
      fechaEn: this.clock.ahora().toISOString(),
      usuarioId: input.usuarioId,
      usuarioNombre: input.usuarioNombre?.trim() || "Usuario",
      usuarioRol: input.usuarioRol,
      accion: input.accion,
      modulo: input.modulo,
      entidadTipo: input.entidadTipo,
      entidadId: input.entidadId,
      entidadEtiqueta: input.entidadEtiqueta,
      resumen: input.resumen,
      antes: input.antes ?? null,
      despues: input.despues ?? null,
      ip: input.ip.trim() || "127.0.0.1",
    });

    await this.logsRepo.guardar(log);
    return log.toDto();
  }
}
