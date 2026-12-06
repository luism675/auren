"use client";

import type { AccionAuditoria, ModuloAuditoria } from "../../contracts";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";

const ACCION_CONFIG: Record<
  AccionAuditoria,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  CREAR: { label: "Creó", variant: "success" },
  ACTUALIZAR: { label: "Editó", variant: "info" },
  ELIMINAR: { label: "Eliminó", variant: "destructive" },
  ESTADO: { label: "Estado", variant: "warning" },
  LOGIN: { label: "Inicio", variant: "neutral" },
  LOGOUT: { label: "Salida", variant: "neutral" },
};

const MODULO_LABELS: Record<ModuloAuditoria, string> = {
  clientes: "Clientes",
  ordenes: "Citas / Órdenes",
  servicios: "Servicios",
  usuarios: "Empleados",
  cobros: "Contabilidad",
  sesiones: "Sesiones",
  configuracion: "Configuración",
  retencion: "Retención",
  portal: "Portal",
};

export function BadgeAccionAuditoria({ accion }: { accion: AccionAuditoria }) {
  const config = ACCION_CONFIG[accion];
  return (
    <Badge variant={config.variant} dot>
      {config.label}
    </Badge>
  );
}

export function etiquetaAccion(accion: AccionAuditoria): string {
  return ACCION_CONFIG[accion].label;
}

export function etiquetaModulo(modulo: ModuloAuditoria): string {
  return MODULO_LABELS[modulo];
}

const enteroFormatter = new Intl.NumberFormat("es-CO");

export function formatDuracion(minutos: number): string {
  const total = Number.isFinite(minutos) ? Math.max(0, Math.round(minutos)) : 0;
  if (total >= 2880) {
    const dias = Math.floor(total / 1440);
    const horasRestantes = Math.floor((total % 1440) / 60);
    if (horasRestantes === 0) return `${enteroFormatter.format(dias)} d`;
    return `${enteroFormatter.format(dias)} d ${horasRestantes} h`;
  }
  const horas = Math.floor(total / 60);
  const mins = total % 60;
  if (horas === 0) return `${enteroFormatter.format(mins)} min`;
  if (mins === 0) return `${enteroFormatter.format(horas)} h`;
  return `${enteroFormatter.format(horas)} h ${mins} min`;
}
