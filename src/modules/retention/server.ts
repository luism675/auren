import { handle, json, readJson } from "@/shared/presentation/http";
import {
  actualizarReferidoSchema,
  ESTADOS_REFERIDO,
  type EstadoReferido,
  type FiltrosPorVencer,
  type FiltrosValoraciones,
} from "./contracts";
import {
  actualizarReferidoMock,
  listarPorVencerMock,
  listarReferidosMock,
  listarValoracionesMock,
  marcarValoracionAtendidaMock,
} from "./infrastructure/mock-retencion-store";

function parseVentana(raw: string | null): FiltrosPorVencer["ventana"] {
  if (raw === "VENCIDOS" || raw === "7_DIAS" || raw === "30_DIAS" || raw === "TODOS") {
    return raw;
  }
  return "TODOS";
}

function parseFiltroValoracion(raw: string | null): FiltrosValoraciones["filtro"] {
  if (
    raw === "TODAS" ||
    raw === "SIN_ATENDER" ||
    raw === "INCONFORMES" ||
    raw === "ATENDIDAS"
  ) {
    return raw;
  }
  return "TODAS";
}

function parseEstadoReferido(raw: string | null): EstadoReferido | "TODOS" {
  if (raw && (ESTADOS_REFERIDO as readonly string[]).includes(raw)) {
    return raw as EstadoReferido;
  }
  return "TODOS";
}

export const retencionPorVencer = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const ventana = parseVentana(url.searchParams.get("ventana"));
    return json(listarPorVencerMock({ q, ventana }));
  }),
};

export const retencionValoraciones = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const filtro = parseFiltroValoracion(url.searchParams.get("filtro"));
    return json(listarValoracionesMock({ q, filtro }));
  }),
};

export const valoracionAtender = {
  PATCH: handle(async (_req, ctx) => {
    const { id } = await ctx.params;
    return json(marcarValoracionAtendidaMock(id ?? ""));
  }),
};

export const referidos = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const estado = parseEstadoReferido(url.searchParams.get("estado"));
    return json(listarReferidosMock({ q, estado }));
  }),
};

export const referidoPorId = {
  PATCH: handle(async (req, ctx) => {
    const { id } = await ctx.params;
    const dto = actualizarReferidoSchema.parse(await readJson(req));
    return json(actualizarReferidoMock(id ?? "", dto));
  }),
};
