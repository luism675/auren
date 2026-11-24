import { z } from "zod";
import { requireRole } from "@/modules/identity";
import { handle, json, readJson } from "@/shared/presentation/http";
import { makeCatalog } from "./composition";
import { actualizarServicioSchema, crearServicioSchema } from "./contracts";

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  estado: z.enum(["TODOS", "ACTIVOS", "INACTIVOS"]).optional().catch(undefined),
  activos: z.string().optional(),
  soloCertificado: z.string().optional(),
});

const idParamSchema = z.object({
  id: z.string().trim().min(1, "Identificador de servicio requerido"),
});

export const servicios = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      estado: url.searchParams.get("estado") ?? undefined,
      activos: url.searchParams.get("activos") ?? undefined,
      soloCertificado: url.searchParams.get("soloCertificado") ?? undefined,
    });

    const estado = parsed.estado ?? (parsed.activos === "true" ? "ACTIVOS" : "TODOS");
    const soloCertificado = parsed.soloCertificado === "true";

    return json(
      await makeCatalog().listarServicios.ejecutar(
        { q: parsed.q, estado, soloCertificado },
        actor,
      ),
    );
  }),

  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const raw = (await readJson(req)) as Record<string, unknown> | null;
    const normalizado =
      raw && typeof raw === "object" && typeof raw.descripcion === "string" && raw.descripcion.trim() === ""
        ? { ...raw, descripcion: null }
        : raw;
    const dto = crearServicioSchema.parse(normalizado);
    return json(await makeCatalog().crearServicio.ejecutar(dto, actor), 201);
  }),
};

export const servicioPorId = {
  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarServicioSchema.parse(await readJson(req));
    return json(await makeCatalog().actualizarServicio.ejecutar(id, dto, actor));
  }),
};
