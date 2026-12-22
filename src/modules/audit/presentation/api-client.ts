import type { ListaPaginada, Paginacion } from "@/shared/application/pagination";
import { apiFetch } from "@/shared/presentation/api-client";
import type {
  AuditoriaResumenDto,
  FiltrosLogs,
  FiltrosSesiones,
  LogAuditoriaDto,
  SesionActividadDto,
  UsuarioSesionesDto,
} from "../contracts";

type Parametros = Record<string, string | number | boolean | undefined>;

function conQuery(ruta: string, parametros: Parametros): string {
  const params = new URLSearchParams();
  for (const [clave, valor] of Object.entries(parametros)) {
    if (valor && valor !== "TODOS") params.set(clave, String(valor));
  }
  return `${ruta}?${params}`;
}

export function fetchLogs(
  filtros: FiltrosLogs,
  paginacion: Paginacion,
): Promise<ListaPaginada<LogAuditoriaDto>> {
  return apiFetch(conQuery("/api/auditoria", { ...filtros, ...paginacion }));
}

export function fetchSesiones(
  filtros: FiltrosSesiones,
  paginacion: Paginacion,
): Promise<ListaPaginada<SesionActividadDto>> {
  return apiFetch(conQuery("/api/auditoria/sesiones", { ...filtros, ...paginacion }));
}

export function fetchUsuariosConSesiones(
  filtros: FiltrosSesiones,
  paginacion: Paginacion,
): Promise<ListaPaginada<UsuarioSesionesDto>> {
  return apiFetch(conQuery("/api/auditoria/sesiones/usuarios", { ...filtros, ...paginacion }));
}

export function fetchResumenAuditoria(): Promise<AuditoriaResumenDto> {
  return apiFetch("/api/auditoria/resumen");
}
