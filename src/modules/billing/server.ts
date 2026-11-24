import { z } from "zod";
import { requireRole } from "@/modules/identity";
import { handle, json, readJson } from "@/shared/presentation/http";
import { makeBilling } from "./composition";
import {
  actualizarFacturaSchema,
  ESTADOS_CAJA,
  METODOS_PAGO,
  registrarPagoSchema,
} from "./contracts";

const filtrosQuerySchema = z.object({
  q: z.string().optional(),
  estadoCaja: z.enum([...ESTADOS_CAJA, "TODOS"]).optional().catch("TODOS"),
  metodo: z.enum([...METODOS_PAGO, "TODOS"]).optional().catch("TODOS"),
});

const idParamSchema = z.object({
  id: z.string().trim().min(1, "Identificador de cobro requerido"),
});

export const cobros = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const url = new URL(req.url);
    const parsed = filtrosQuerySchema.parse({
      q: url.searchParams.get("q") ?? undefined,
      estadoCaja: url.searchParams.get("estadoCaja") ?? undefined,
      metodo: url.searchParams.get("metodo") ?? undefined,
    });

    return json(
      await makeBilling().listarMovimientosCaja.ejecutar(
        {
          q: parsed.q,
          estadoCaja: parsed.estadoCaja ?? "TODOS",
          metodo: parsed.metodo ?? "TODOS",
        },
        actor,
      ),
    );
  }),
};

export const cobroPorId = {
  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarFacturaSchema.parse(await readJson(req));
    return json(await makeBilling().actualizarNumeroFactura.ejecutar(id, dto, actor));
  }),
};

export const cobroPago = {
  POST: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = registrarPagoSchema.parse(await readJson(req));
    return json(await makeBilling().registrarPago.ejecutar(id, dto, actor));
  }),
};
