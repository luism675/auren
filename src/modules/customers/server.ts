import { z } from "zod";
import { requireRole } from "@/modules/identity";
import { handle, json, readJson } from "@/shared/presentation/http";
import { makeCustomers } from "./composition";
import { actualizarClienteSchema, crearClienteSchema, TIPOS_CLIENTE } from "./contracts";

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  tipo: z
    .enum([...TIPOS_CLIENTE, "TODOS"])
    .optional()
    .catch("TODOS"),
  consentimiento: z.enum(["TODOS", "SI"]).optional().catch("TODOS"),
  municipio: z.string().optional(),
  barrio: z.string().optional(),
});

const idParamSchema = z.object({ id: z.string().min(1) });

export const clientes = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      tipo: url.searchParams.get("tipo") ?? undefined,
      consentimiento: url.searchParams.get("consentimiento") ?? undefined,
      municipio: url.searchParams.get("municipio") ?? undefined,
      barrio: url.searchParams.get("barrio") ?? undefined,
    });

    return json(
      await makeCustomers().listarClientes.ejecutar(
        {
          q: parsed.q,
          tipo: parsed.tipo ?? "TODOS",
          consentimiento: parsed.consentimiento ?? "TODOS",
          municipio: parsed.municipio,
          barrio: parsed.barrio,
        },
        actor,
      ),
    );
  }),

  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const dto = crearClienteSchema.parse(await readJson(req));
    return json(await makeCustomers().crearCliente.ejecutar(dto, actor), 201);
  }),
};

export const clientePorId = {
  GET: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makeCustomers().obtenerCliente.ejecutar(id, actor));
  }),

  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarClienteSchema.parse(await readJson(req));
    return json(await makeCustomers().actualizarCliente.ejecutar(id, dto, actor));
  }),

  DELETE: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    await makeCustomers().archivarCliente.ejecutar(id, actor);
    return json({ ok: true });
  }),
};
