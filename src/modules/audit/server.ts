import { z } from "zod";
import { requireRole } from "@/modules/identity";
import { ROLES } from "@/shared/application/actor";
import { handle, json } from "@/shared/presentation/http";
import { paginacionSchema } from "@/shared/presentation/pagination-schema";
import { makeAudit } from "./composition";
import { ACCIONES_AUDITORIA, MODULOS_AUDITORIA } from "./contracts";

const filtrosComunes = {
  q: z.string().trim().max(120).optional(),
  rol: z.enum([...ROLES, "TODOS"]).optional().catch("TODOS"),
};

const logsQuerySchema = paginacionSchema.extend({
  ...filtrosComunes,
  accion: z.enum([...ACCIONES_AUDITORIA, "TODOS"]).optional().catch("TODOS"),
  modulo: z.enum([...MODULOS_AUDITORIA, "TODOS"]).optional().catch("TODOS"),
});

const sesionesQuerySchema = paginacionSchema.extend({
  ...filtrosComunes,
  soloActivas: z
    .string()
    .optional()
    .transform((valor) => valor === "true"),
  usuarioId: z.guid("Identificador de usuario inválido").optional(),
});

function leerQuery(req: Request): Record<string, string> {
  return Object.fromEntries(new URL(req.url).searchParams);
}

export const auditoria = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { pagina, porPagina, ...filtros } = logsQuerySchema.parse(leerQuery(req));
    return json(await makeAudit().listarLogs.ejecutar(filtros, { pagina, porPagina }, actor));
  }),
};

export const auditoriaSesiones = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { pagina, porPagina, ...filtros } = sesionesQuerySchema.parse(leerQuery(req));
    return json(await makeAudit().listarSesiones.ejecutar(filtros, { pagina, porPagina }, actor));
  }),
};

export const auditoriaUsuarios = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { pagina, porPagina, ...filtros } = sesionesQuerySchema.parse(leerQuery(req));
    return json(
      await makeAudit().listarUsuariosConSesiones.ejecutar(filtros, { pagina, porPagina }, actor),
    );
  }),
};

export const auditoriaResumen = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    return json(await makeAudit().consultarResumen.ejecutar(actor));
  }),
};
