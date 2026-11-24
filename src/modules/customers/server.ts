import { z } from "zod";
import { requireRole } from "@/modules/identity";
import { handle, json, readJson } from "@/shared/presentation/http";
import { makeCustomers } from "./composition";
import { crearClienteSchema, TIPOS_CLIENTE } from "./contracts";

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  tipo: z.enum([...TIPOS_CLIENTE, "TODOS"]).optional().catch("TODOS"),
  consentimiento: z.enum(["TODOS", "SI"]).optional().catch("TODOS"),
});

export const clientes = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      tipo: url.searchParams.get("tipo") ?? undefined,
      consentimiento: url.searchParams.get("consentimiento") ?? undefined,
    });

    return json(
      await makeCustomers().listarClientes.ejecutar(
        {
          q: parsed.q,
          tipo: parsed.tipo ?? "TODOS",
          consentimiento: parsed.consentimiento ?? "TODOS",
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
