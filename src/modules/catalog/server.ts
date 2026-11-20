import { handle, json, readJson } from "@/shared/presentation/http";
import { actualizarServicioSchema, servicioFormSchema } from "./contracts";
import {
  actualizarServicioMock,
  crearServicioMock,
  listarServiciosMock,
} from "./infrastructure/mock-servicios";

function parseEstado(
  estadoParam: string | null,
  activosParam: string | null,
): "TODOS" | "ACTIVOS" | "INACTIVOS" {
  if (estadoParam === "TODOS" || estadoParam === "ACTIVOS" || estadoParam === "INACTIVOS") {
    return estadoParam;
  }
  if (activosParam === "true") return "ACTIVOS";
  return "TODOS";
}

export const servicios = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const estado = parseEstado(
      url.searchParams.get("estado"),
      url.searchParams.get("activos"),
    );
    const soloCertificado = url.searchParams.get("soloCertificado") === "true";

    return json(listarServiciosMock({ q, estado, soloCertificado }));
  }),

  POST: handle(async (req) => {
    const dto = servicioFormSchema.parse(await readJson(req));
    const creado = crearServicioMock(dto);
    return json(creado, 201);
  }),
};

export const servicioPorId = {
  PATCH: handle(async (req, ctx) => {
    const { id } = await ctx.params;
    const dto = actualizarServicioSchema.parse(await readJson(req));
    const actualizado = actualizarServicioMock(id ?? "", dto);
    return json(actualizado);
  }),
};
