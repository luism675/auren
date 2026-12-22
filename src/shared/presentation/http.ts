import { ZodError } from "zod";
import { DomainError, TooManyRequestsError, ValidationError } from "@/shared/domain/errors";

type Ctx = { params: Promise<Record<string, string>> };
export type Handler = (req: Request, ctx: Ctx) => Promise<Response>;

const STATUS: Record<string, number> = {
  VALIDATION: 422,
  NOT_FOUND: 404,
  CONFLICT: 409,
  FORBIDDEN: 403,
  UNAUTHORIZED: 401,
  TOO_MANY_REQUESTS: 429,
};

export const json = (data: unknown, status = 200) => Response.json(data, { status });

/** Extrae la IP del cliente desde cabeceras estándar o usa 127.0.0.1 en local. */
export function extractClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ValidationError("El cuerpo de la solicitud no es un JSON válido");
  }
}

/** Envuelve un handler: traduce errores de dominio y de validación a respuestas HTTP. */
export const handle =
  (fn: Handler): Handler =>
  async (req, ctx) => {
    try {
      return await fn(req, ctx);
    } catch (e) {
      if (e instanceof ZodError) {
        const details = e.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
        return json({ error: { code: "VALIDATION", message: "Datos inválidos", details } }, 422);
      }
      if (e instanceof DomainError) {
        const res = json({ error: { code: e.code, message: e.message } }, STATUS[e.code] ?? 400);
        if (e instanceof TooManyRequestsError && e.reintentarEnSegundos !== undefined) {
          res.headers.set("Retry-After", String(e.reintentarEnSegundos));
        }
        return res;
      }
      console.error(e);
      return json({ error: { code: "INTERNAL", message: "Error interno del servidor" } }, 500);
    }
  };
