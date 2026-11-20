import { handle, json, readJson } from "@/shared/presentation/http";
import { crearClienteSchema, TIPOS_CLIENTE, type TipoCliente } from "./contracts";
import { crearClienteMock, listarClientes } from "./infrastructure/mock-clientes-store";

function parseTipo(raw: string | null): TipoCliente | "TODOS" {
  if (raw && (TIPOS_CLIENTE as readonly string[]).includes(raw)) {
    return raw as TipoCliente;
  }
  return "TODOS";
}

export const clientes = {
  GET: handle(async (req) => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? undefined;
    const tipo = parseTipo(url.searchParams.get("tipo"));
    const consentimiento = url.searchParams.get("consentimiento") === "SI" ? "SI" : "TODOS";

    return json(listarClientes({ q, tipo, consentimiento }));
  }),

  POST: handle(async (req) => {
    const dto = crearClienteSchema.parse(await readJson(req));
    const creado = crearClienteMock(dto);
    return json(creado, 201);
  }),
};
