import { z } from "zod";
import { requireRole } from "@/modules/identity";
import { ROLES } from "@/shared/application/actor";
import { handle, json } from "@/shared/presentation/http";
import { makeAudit } from "./composition";
import { ACCIONES_AUDITORIA, MODULOS_AUDITORIA } from "./contracts";

const filtrosQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  rol: z.enum([...ROLES, "TODOS"]).optional().catch("TODOS"),
  accion: z.enum([...ACCIONES_AUDITORIA, "TODOS"]).optional().catch("TODOS"),
  modulo: z.enum([...MODULOS_AUDITORIA, "TODOS"]).optional().catch("TODOS"),
  soloActivas: z.string().optional(),
});

export const auditoria = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      rol: url.searchParams.get("rol") ?? undefined,
      accion: url.searchParams.get("accion") ?? undefined,
      modulo: url.searchParams.get("modulo") ?? undefined,
      soloActivas: url.searchParams.get("soloActivas") ?? undefined,
    });

    return json(
      await makeAudit().consultarAuditoria.ejecutar(
        {
          q: parsed.q,
          rol: parsed.rol,
          accion: parsed.accion,
          modulo: parsed.modulo,
          soloActivas: parsed.soloActivas === "true",
        },
        actor,
      ),
    );
  }),
};
