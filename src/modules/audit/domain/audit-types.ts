export type RolAuditoria = "ADMIN" | "ASESOR" | "TECNICO";

export type AccionAuditoriaDominio =
  | "CREAR"
  | "ACTUALIZAR"
  | "ELIMINAR"
  | "ESTADO"
  | "LOGIN"
  | "LOGOUT";

export type ModuloAuditoriaDominio =
  | "clientes"
  | "ordenes"
  | "servicios"
  | "usuarios"
  | "cobros"
  | "sesiones"
  | "configuracion"
  | "retencion"
  | "portal";

export type ValorAuditoriaDominio = string | number | boolean | null;

export interface AuditoriaResumenSnapshot {
  usuariosEnLinea: number;
  sesionesHoy: number;
  tiempoPromedioMinutos: number;
  eventosHoy: number;
  eliminacionesRecientes: number;
}
