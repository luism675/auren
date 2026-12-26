import { z } from "zod";
import { requireRole } from "@/modules/identity";
import type { Actor } from "@/shared/application/actor";
import { paginacionSchema } from "@/shared/presentation/pagination-schema";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeWorkorders } from "./composition";
import {
  actualizarOrdenSchema,
  crearOrdenSchema,
  ESTADOS_ORDEN,
  finalizarOrdenSchema,
  iniciarOrdenSchema,
  programarOrdenSchema,
  reprogramarOrdenSchema,
  subirEvidenciaSchema,
} from "./contracts";
import {
  auditarEstadoOrden,
  auditarEvidenciaEliminada,
  auditarEvidenciaSubida,
  auditarOrdenActualizada,
  auditarOrdenCreada,
} from "./server-audit";

const instanteSchema = z.iso
  .datetime({ offset: true, error: "Ingresa una fecha con hora y zona horaria" })
  .transform((valor) => new Date(valor));

const filtrosQuerySchema = paginacionSchema.extend({
  desde: instanteSchema.optional(),
  hasta: instanteSchema.optional(),
  q: z.string().optional(),
  estado: z.enum([...ESTADOS_ORDEN, "TODOS"]).optional().catch("TODOS"),
  tecnicoId: z.string().optional(),
  soloHoy: z.string().optional(),
  solicitadasPorCliente: z.string().optional(),
});

const misOrdenesQuerySchema = z.object({
  estado: z.enum([...ESTADOS_ORDEN, "TODOS"]).optional().catch("TODOS"),
  soloHoy: z.string().optional(),
});

const idParamSchema = z.object({ id: z.string().min(1) });
const evidenciaParamSchema = z.object({
  id: z.string().min(1),
  evidenciaId: z.string().min(1),
});

async function readOptionalJson(req: Request): Promise<unknown> {
  const raw = (await req.text()).trim();
  if (!raw) return {};
  return readJson(
    new Request(req.url, {
      method: req.method,
      headers: { "content-type": "application/json" },
      body: raw,
    }),
  );
}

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
    const { desde, hasta, pagina, porPagina, ...parsed } = filtrosQuerySchema.parse(
      Object.fromEntries(new URL(req.url).searchParams),
    );
    const filtros = {
      ...parsed,
      soloHoy: parsed.soloHoy === "true",
      solicitadasPorCliente: parsed.solicitadasPorCliente === "true",
    };
    const app = makeWorkorders();

    if (desde || hasta) {
      return json(await app.listarOrdenesCalendario.ejecutar({ ...filtros, desde, hasta }, actor));
    }
    return json(await app.listarOrdenes.ejecutar({ ...filtros, pagina, porPagina }, actor));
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
    const dto = iniciarOrdenSchema.parse(await readOptionalJson(req));
    const app = makeWorkorders();
    const antes = await obtenerSnapshotPrevio(app, id, actor);
    const actualizada = await app.iniciarOrden.ejecutar(id, actor, dto);
    await auditarEstadoOrden(actor, "Inició", antes, actualizada, extractClientIp(req));
    return json(actualizada);
  }),

  finalizar: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = finalizarOrdenSchema.parse(await readOptionalJson(req));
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

export const ordenEvidencias = {
  GET: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makeWorkorders().listarEvidencias.ejecutar(id, actor));
  }),

  POST: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = subirEvidenciaSchema.parse(await readJson(req));
    const app = makeWorkorders();
    const creada = await app.subirEvidencia.ejecutar(id, dto, actor);
    const orden = await obtenerSnapshotPrevio(app, id, actor);
    await auditarEvidenciaSubida(actor, orden, creada, extractClientIp(req));
    return json(creada, 201);
  }),
};

export const ordenEvidenciaDetalle = {
  DELETE: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const { id, evidenciaId } = evidenciaParamSchema.parse(await ctx.params);
    const app = makeWorkorders();
    const orden = await obtenerSnapshotPrevio(app, id, actor);
    const eliminada = await app.eliminarEvidencia.ejecutar(id, evidenciaId, actor);
    await auditarEvidenciaEliminada(actor, orden, eliminada, extractClientIp(req));
    return json(eliminada);
  }),
};

/** La app Android borra de su base local lo que no venga aquí: esta respuesta nunca se pagina. */
export const misOrdenes = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const url = new URL(req.url);
    const parsed = misOrdenesQuerySchema.parse({
      estado: url.searchParams.get("estado") ?? undefined,
      soloHoy: url.searchParams.get("soloHoy") ?? undefined,
    });

    return json(
      await makeWorkorders().listarMisOrdenes.ejecutar(
        { estado: parsed.estado, soloHoy: parsed.soloHoy === "true" },
        actor,
      ),
    );
  }),
};
