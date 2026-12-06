import { z } from "zod";
import { requireRole } from "@/modules/identity";
import type { Actor } from "@/shared/application/actor";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeWorkorders } from "./composition";
import {
  actualizarOrdenSchema,
  crearOrdenSchema,
  ESTADOS_ORDEN,
  finalizarOrdenSchema,
  programarOrdenSchema,
  reprogramarOrdenSchema,
} from "./contracts";
import {
  auditarEstadoOrden,
  auditarOrdenActualizada,
  auditarOrdenCreada,
} from "./server-audit";

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  estado: z.enum([...ESTADOS_ORDEN, "TODOS"]).optional().catch("TODOS"),
  tecnicoId: z.string().optional(),
  soloHoy: z.string().optional(),
});

const idParamSchema = z.object({ id: z.string().min(1) });

async function obtenerSnapshotPrevio(
  app: ReturnType<typeof makeWorkorders>,
  id: string,
  actor: Actor,
) {
  return app.obtenerOrden.ejecutar(id, actor).catch(() => null);
}

export const ordenes = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      estado: url.searchParams.get("estado") ?? undefined,
      tecnicoId: url.searchParams.get("tecnicoId") ?? undefined,
      soloHoy: url.searchParams.get("soloHoy") ?? undefined,
    });

    return json(
      await makeWorkorders().listarOrdenes.ejecutar(
        {
          q: parsed.q,
          estado: parsed.estado ?? "TODOS",
          tecnicoId: parsed.tecnicoId,
          soloHoy: parsed.soloHoy === "true",
        },
        actor,
      ),
    );
  }),

  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const dto = crearOrdenSchema.parse(await readJson(req));
    const creada = await makeWorkorders().crearOrden.ejecutar(dto, actor);
    await auditarOrdenCreada(actor, creada, extractClientIp(req));
    return json(creada, 201);
  }),
};

export const ordenPorId = {
  GET: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makeWorkorders().obtenerOrden.ejecutar(id, actor));
  }),

  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarOrdenSchema.parse(await readJson(req));
    const app = makeWorkorders();
    const antes = await obtenerSnapshotPrevio(app, id, actor);
    const actualizada = await app.actualizarOrden.ejecutar(id, dto, actor);
    await auditarOrdenActualizada(actor, antes, actualizada, extractClientIp(req));
    return json(actualizada);
  }),
};

export const ordenAcciones = {
  programar: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = programarOrdenSchema.parse(await readJson(req));
    const app = makeWorkorders();
    const antes = await obtenerSnapshotPrevio(app, id, actor);
    const actualizada = await app.programarOrden.ejecutar(id, dto, actor);
    await auditarEstadoOrden(actor, "Confirmó", antes, actualizada, extractClientIp(req));
    return json(actualizada);
  }),

  reprogramar: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = reprogramarOrdenSchema.parse(await readJson(req));
    const app = makeWorkorders();
    const antes = await obtenerSnapshotPrevio(app, id, actor);
    const actualizada = await app.reprogramarOrden.ejecutar(id, dto, actor);
    await auditarEstadoOrden(actor, "Reprogramó", antes, actualizada, extractClientIp(req));
    return json(actualizada);
  }),

  iniciar: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const app = makeWorkorders();
    const antes = await obtenerSnapshotPrevio(app, id, actor);
    const actualizada = await app.iniciarOrden.ejecutar(id, actor);
    await auditarEstadoOrden(actor, "Inició", antes, actualizada, extractClientIp(req));
    return json(actualizada);
  }),

  finalizar: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = finalizarOrdenSchema.parse(await readJson(req));
    const app = makeWorkorders();
    const antes = await obtenerSnapshotPrevio(app, id, actor);
    const actualizada = await app.finalizarOrden.ejecutar(id, dto, actor);
    await auditarEstadoOrden(actor, "Finalizó", antes, actualizada, extractClientIp(req));
    return json(actualizada);
  }),

  cancelar: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const app = makeWorkorders();
    const antes = await obtenerSnapshotPrevio(app, id, actor);
    const actualizada = await app.cancelarOrden.ejecutar(id, actor);
    await auditarEstadoOrden(actor, "Canceló", antes, actualizada, extractClientIp(req));
    return json(actualizada);
  }),
};
