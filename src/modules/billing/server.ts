import { z } from "zod";
import { makeAuditoriaRecorder } from "@/modules/audit";
import { requireRole } from "@/modules/identity";
import type { Actor } from "@/shared/application/actor";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { paginacionSchema } from "@/shared/presentation/pagination-schema";
import { makeBilling } from "./composition";
import {
  actualizarFacturaSchema,
  ESTADOS_CAJA,
  METODOS_PAGO,
  type MovimientoCajaDto,
  prepararFacturasSchema,
  type RegistrarPagoDto,
  registrarPagoSchema,
  subirFacturaSchema,
} from "./contracts";

function etiquetaMetodoAuditoria(dto: RegistrarPagoDto): string {
  if (dto.abonos && dto.abonos.length > 0) {
    const metodos = [...new Set(dto.abonos.map((a) => a.metodo))];
    if (metodos.length > 1) return "pago mixto";
    return metodos[0]!.toLowerCase();
  }
  return dto.metodo ? dto.metodo.toLowerCase() : "pago";
}

function snapshotCobro(m: MovimientoCajaDto) {
  return {
    estadoCaja: m.estadoCaja,
    valor: m.valor,
    valorPagado: m.valorPagado,
    saldoPendiente: m.saldoPendiente,
    metodo: m.metodo,
    referencia: m.referencia,
    numeroFactura: m.numeroFactura,
    facturaRuta: m.facturaRuta,
    pagadoEn: m.pagadoEn,
  };
}

async function buscarCobroParaAuditoria(
  app: ReturnType<typeof makeBilling>,
  id: string,
  actor: Actor,
): Promise<MovimientoCajaDto | null> {
  return app.obtenerMovimientoCaja.ejecutar(id, actor).catch(() => null);
}

const filtrosQuerySchema = paginacionSchema.extend({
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
      pagina: url.searchParams.get("pagina") ?? undefined,
      porPagina: url.searchParams.get("porPagina") ?? undefined,
    });

    return json(
      await makeBilling().listarMovimientosCaja.ejecutar(
        {
          q: parsed.q,
          estadoCaja: parsed.estadoCaja ?? "TODOS",
          metodo: parsed.metodo ?? "TODOS",
        },
        { pagina: parsed.pagina, porPagina: parsed.porPagina },
        actor,
      ),
    );
  }),
};

export const cobroPorId = {
  GET: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makeBilling().obtenerMovimientoCaja.ejecutar(id, actor));
  }),

  PATCH: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = actualizarFacturaSchema.parse(await readJson(req));
    const app = makeBilling();
    const antes = await buscarCobroParaAuditoria(app, id, actor);
    const actualizado = await app.actualizarNumeroFactura.ejecutar(id, dto, actor);
    const etiqueta = `OS-${actualizado.ordenNumero} · ${actualizado.clienteNombre}`;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ACTUALIZAR",
      modulo: "cobros",
      entidadTipo: "Cobro",
      entidadId: actualizado.cobroId ?? actualizado.id,
      entidadEtiqueta: etiqueta,
      resumen: `Actualizó factura de ${etiqueta}`,
      antes: antes ? snapshotCobro(antes) : null,
      despues: snapshotCobro(actualizado),
      ip: extractClientIp(req),
    });
    return json(actualizado);
  }),
};

export const ordenCobro = {
  GET: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makeBilling().obtenerCobroPorOrden.ejecutar(id, actor));
  }),
};

export const cobroPago = {
  POST: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = registrarPagoSchema.parse(await readJson(req));
    const app = makeBilling();
    const antes = await buscarCobroParaAuditoria(app, id, actor);
    const actualizado = await app.registrarPago.ejecutar(id, dto, actor);
    const etiqueta = `OS-${actualizado.ordenNumero} · ${actualizado.clienteNombre}`;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ESTADO",
      modulo: "cobros",
      entidadTipo: "Cobro",
      entidadId: actualizado.cobroId ?? actualizado.id,
      entidadEtiqueta: etiqueta,
      resumen: `Registró pago (${etiquetaMetodoAuditoria(dto)}) para ${etiqueta}`,
      antes: antes ? snapshotCobro(antes) : null,
      despues: snapshotCobro(actualizado),
      ip: extractClientIp(req),
    });
    return json(actualizado);
  }),
};

/** Paso previo a `cobroFacturaFoto.POST`: firma las subidas, no modifica el cobro. */
export const cobroFacturaSubidas = {
  POST: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = prepararFacturasSchema.parse(await readJson(req));
    return json(await makeBilling().prepararSubidaFacturas.ejecutar(id, dto, actor));
  }),
};

export const cobroFacturaFoto = {
  POST: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const dto = subirFacturaSchema.parse(await readJson(req));

    const app = makeBilling();
    const antes = await buscarCobroParaAuditoria(app, id, actor);
    const actualizado = await app.subirFacturaFoto.ejecutar(id, dto, actor);
    const etiqueta = `OS-${actualizado.ordenNumero} · ${actualizado.clienteNombre}`;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ACTUALIZAR",
      modulo: "cobros",
      entidadTipo: "Cobro",
      entidadId: actualizado.cobroId ?? actualizado.id,
      entidadEtiqueta: etiqueta,
      resumen: `Subió foto de factura para ${etiqueta}`,
      antes: antes ? snapshotCobro(antes) : null,
      despues: snapshotCobro(actualizado),
      ip: extractClientIp(req),
    });
    return json(actualizado);
  }),
  DELETE: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const comprobanteId = new URL(req.url).searchParams.get("comprobanteId")?.trim() ?? "";
    const { id: validComprobanteId } = idParamSchema.parse({ id: comprobanteId });

    const app = makeBilling();
    const antes = await buscarCobroParaAuditoria(app, id, actor);
    const actualizado = await app.eliminarFacturaFoto.ejecutar(id, validComprobanteId, actor);
    const etiqueta = `OS-${actualizado.ordenNumero} · ${actualizado.clienteNombre}`;
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ELIMINAR",
      modulo: "cobros",
      entidadTipo: "Cobro",
      entidadId: actualizado.cobroId ?? actualizado.id,
      entidadEtiqueta: etiqueta,
      resumen: `Eliminó comprobante de ${etiqueta}`,
      antes: antes ? snapshotCobro(antes) : null,
      despues: snapshotCobro(actualizado),
      ip: extractClientIp(req),
    });
    return json(actualizado);
  }),
};
