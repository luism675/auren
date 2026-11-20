import { ROLES, type Rol } from "@/shared/application/actor";
import { handle, json } from "@/shared/presentation/http";
import {
  ACCIONES_AUDITORIA,
  MODULOS_AUDITORIA,
  type AccionAuditoria,
  type ModuloAuditoria,
} from "./contracts";
import { consultarAuditoriaMock } from "./infrastructure/mock-auditoria-store";

function parseRol(raw: string | null): Rol | "TODOS" {
  if (raw && (ROLES as readonly string[]).includes(raw)) return raw as Rol;
  return "TODOS";
}

function parseAccion(raw: string | null): AccionAuditoria | "TODOS" {
  if (raw && (ACCIONES_AUDITORIA as readonly string[]).includes(raw)) {
    return raw as AccionAuditoria;
  }
  return "TODOS";
}

function parseModulo(raw: string | null): ModuloAuditoria | "TODOS" {
  if (raw && (MODULOS_AUDITORIA as readonly string[]).includes(raw)) {
    return raw as ModuloAuditoria;
  }
  return "TODOS";
}

export const auditoria = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const rol = parseRol(url.searchParams.get("rol"));
    const accion = parseAccion(url.searchParams.get("accion"));
    const modulo = parseModulo(url.searchParams.get("modulo"));
    const soloActivas = url.searchParams.get("soloActivas") === "true";

    return json(consultarAuditoriaMock({ q, rol, accion, modulo, soloActivas }));
  }),
};
