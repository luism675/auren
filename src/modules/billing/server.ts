import { handle, json, readJson } from "@/shared/presentation/http";
import {
  actualizarFacturaSchema,
  ESTADOS_CAJA,
  METODOS_PAGO,
  registrarPagoSchema,
  type EstadoCaja,
  type MetodoPago,
} from "./contracts";
import {
  actualizarFacturaMock,
  listarMovimientosCajaMock,
  registrarPagoMock,
} from "./infrastructure/mock-cobros-store";

function parseEstadoCaja(raw: string | null): EstadoCaja | "TODOS" {
  if (raw && (ESTADOS_CAJA as readonly string[]).includes(raw)) {
    return raw as EstadoCaja;
  }
  return "TODOS";
}

function parseMetodo(raw: string | null): MetodoPago | "TODOS" {
  if (raw && (METODOS_PAGO as readonly string[]).includes(raw)) {
    return raw as MetodoPago;
  }
  return "TODOS";
}

export const cobros = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const estadoCaja = parseEstadoCaja(url.searchParams.get("estadoCaja"));
    const metodo = parseMetodo(url.searchParams.get("metodo"));

    return json(listarMovimientosCajaMock({ q, estadoCaja, metodo }));
  }),
};

export const cobroPorId = {
  PATCH: handle(async (req, ctx) => {
    const { id } = await ctx.params;
    const dto = actualizarFacturaSchema.parse(await readJson(req));
    return json(actualizarFacturaMock(id ?? "", dto));
  }),
};

export const cobroPago = {
  POST: handle(async (req, ctx) => {
    const { id } = await ctx.params;
    const dto = registrarPagoSchema.parse(await readJson(req));
    return json(registrarPagoMock(id ?? "", dto));
  }),
};
