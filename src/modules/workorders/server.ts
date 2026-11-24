import { z } from "zod";
import { requireRole } from "@/modules/identity";
import { handle, json, readJson } from "@/shared/presentation/http";
import { makeWorkorders } from "./composition";
import { crearOrdenSchema, ESTADOS_ORDEN } from "./contracts";

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  estado: z.enum([...ESTADOS_ORDEN, "TODOS"]).optional().catch("TODOS"),
  tecnicoId: z.string().optional(),
  soloHoy: z.string().optional(),
});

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
    return json(await makeWorkorders().crearOrden.ejecutar(dto, actor), 201);
  }),
};
