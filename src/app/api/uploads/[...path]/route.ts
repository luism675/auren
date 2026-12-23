import path from "node:path";
import { getActor } from "@/modules/identity";
import { makeVerificarAccesoEvidencia } from "@/modules/workorders";
import { makeFileStorage } from "@/shared/infrastructure/storage/file-storage-factory";
import { aRutaInterna } from "@/shared/infrastructure/storage/internal-path";

const CARPETAS_PUBLICAS = new Set(["logos"]);
const CARPETAS_PRIVADAS = new Set(["facturas", "evidencias"]);
const ARCHIVO_VALIDO = /^[a-zA-Z0-9._-]+$/;

const CONTENT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

export async function GET(
  req: Request,
  ctx: { params: Promise<{ path?: string[] }> },
): Promise<Response> {
  const { path: segmentos = [] } = await ctx.params;
  if (segmentos.length !== 2) {
    return new Response("Not Found", { status: 404 });
  }

  const [carpeta, archivo] = segmentos;
  const esPublica = Boolean(carpeta && CARPETAS_PUBLICAS.has(carpeta));
  const esPrivada = Boolean(carpeta && CARPETAS_PRIVADAS.has(carpeta));

  if (!carpeta || !archivo || (!esPublica && !esPrivada) || !ARCHIVO_VALIDO.test(archivo)) {
    return new Response("Not Found", { status: 404 });
  }

  const ruta = aRutaInterna(`${carpeta}/${archivo}`);

  if (esPrivada) {
    const actor = await getActor(req);
    if (!actor) {
      return Response.json(
        { error: { code: "UNAUTHORIZED", message: "No autenticado" } },
        { status: 401 },
      );
    }
    if (carpeta === "facturas" && actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      return Response.json(
        { error: { code: "FORBIDDEN", message: "Sin permisos para ver comprobantes" } },
        { status: 403 },
      );
    }
    if (carpeta === "evidencias" && !(await makeVerificarAccesoEvidencia().ejecutar(ruta, actor))) {
      return Response.json(
        { error: { code: "FORBIDDEN", message: "Sin permisos para ver esta evidencia" } },
        { status: 403 },
      );
    }
  }

  const ext = path.extname(archivo).toLowerCase();
  const contentType = CONTENT_TYPES[ext];
  if (!contentType) {
    return new Response("Not Found", { status: 404 });
  }

  const contenido = await makeFileStorage().leer(ruta);
  if (!contenido) {
    return new Response("Not Found", { status: 404 });
  }

  const headers = new Headers({
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": esPrivada ? "private, no-store" : "public, max-age=31536000, immutable",
  });
  if (ext === ".svg") {
    headers.set("Content-Security-Policy", "sandbox");
  }
  return new Response(new Uint8Array(contenido), { status: 200, headers });
}
