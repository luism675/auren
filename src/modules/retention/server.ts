import { z } from "zod";
import { requireRole } from "@/modules/identity";
import { handle, json, readJson } from "@/shared/presentation/http";
import { makeRetention } from "./composition";
import { actualizarReferidoSchema, ESTADOS_REFERIDO } from "./contracts";

const idParamSchema = z.object({
  id: z.string().trim().min(1, "Identificador requerido"),
});

const porVencerQuerySchema = z.object({
  q: z.string().optional(),
  ventana: z.enum(["TODOS", "VENCIDOS", "7_DIAS", "30_DIAS"]).optional().catch("TODOS"),
});

const valoracionesQuerySchema = z.object({
  q: z.string().optional(),
  filtro: z
    .enum(["TODAS", "SIN_ATENDER", "INCONFORMES", "ATENDIDAS"])
    .optional()
    .catch("TODAS"),
});

const referidosQuerySchema = z.object({
  q: z.string().optional(),
  estado: z
    .enum([...ESTADOS_REFERIDO, "TODOS"])
    .optional()
    .catch("TODOS"),
});

export const retencionPorVencer = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const filtros = porVencerQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      ventana: url.searchParams.get("ventana") ?? undefined,
    });
    return json(await makeRetention().listarPorVencer.ejecutar(filtros, actor));
  }),
};

export const retencionValoraciones = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const filtros = valoracionesQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      filtro: url.searchParams.get("filtro") ?? undefined,
    });
    return json(await makeRetention().listarValoraciones.ejecutar(filtros, actor));
  }),
};

export const valoracionAtender = {
  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makeRetention().atenderValoracion.ejecutar(id, actor));
  }),
};

export const referidos = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const filtros = referidosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      estado: url.searchParams.get("estado") ?? undefined,
    });
    return json(await makeRetention().listarReferidos.ejecutar(filtros, actor));
  }),
};

export const referidoPorId = {
  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarReferidoSchema.parse(await readJson(req));
    return json(await makeRetention().actualizarReferido.ejecutar(id, dto, actor));
  }),
};
