import { handle, json, readJson } from "@/shared/presentation/http";
import { crearOrdenSchema, ESTADOS_ORDEN, type EstadoOrden } from "./contracts";
import { crearOrdenMock, listarOrdenes } from "./infrastructure/mock-ordenes-store";

function parseEstado(raw: string | null): EstadoOrden | "TODOS" {
  if (raw && (ESTADOS_ORDEN as readonly string[]).includes(raw)) {
    return raw as EstadoOrden;
  }
  return "TODOS";
}

export const ordenes = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const estado = parseEstado(url.searchParams.get("estado"));
    const tecnicoId = url.searchParams.get("tecnicoId") ?? undefined;
    const soloHoy = url.searchParams.get("soloHoy") === "true";

    return json(await listarOrdenes({ q, estado, tecnicoId, soloHoy }));
  }),

  POST: handle(async (req) => {
    const dto = crearOrdenSchema.parse(await readJson(req));
    const creada = await crearOrdenMock(dto);
    return json(creada, 201);
  }),
};
