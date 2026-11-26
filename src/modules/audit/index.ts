/** Tipos públicos de respuesta y filtros para consultar auditoría desde otros slices. */
export type { AuditoriaResponse, FiltrosAuditoria } from "./contracts";

/** Puerto y entrada pública para registrar eventos de auditoría desde otros slices. */
export type { AuditoriaRecorder, RegistrarAuditoriaInput } from "./composition";

/** Fábrica del puerto de escritura de auditoría. */
export { makeAuditoriaRecorder } from "./composition";
