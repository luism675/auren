import { z } from "zod";
import { makeAuditoriaRecorder, type RegistrarAuditoriaInput } from "@/modules/audit";
import { requireRole } from "@/modules/identity";
import { extractClientIp, handle, json, readJson, type Handler } from "@/shared/presentation/http";
import { makePortal } from "./composition";
import {
  recomendarPersonaPortalSchema,
  solicitarServicioPortalSchema,
  valorarServicioPortalSchema,
} from "./contracts";
import type { AccionPortal } from "./domain/request-rate-limiter";

const idParamSchema = z.object({ id: z.string().min(1) });
const MODULO_PORTAL = "portal" as unknown as RegistrarAuditoriaInput["modulo"];

function withNoReferrer(fn: Handler): Handler {
  return async (req, ctx) => {
    const res = await fn(req, ctx);
    const headers = new Headers(res.headers);
    headers.set("Referrer-Policy", "no-referrer");
    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers,
    });
  };
}

/** Endpoint público del portal: aplica los límites antes de leer el cuerpo o consultar la BD. */
function endpointPublico(
  accion: AccionPortal,
  fn: (req: Request, token: string) => Promise<Response>,
): Handler {
  return withNoReferrer(
    handle(async (req, ctx) => {
      const { token = "" } = await ctx.params;
      await makePortal().limitarSolicitudes.ejecutar({ accion, ip: extractClientIp(req), token });
      return fn(req, token);
    }),
  );
}

export const portalVista = {
  GET: endpointPublico("lectura", async (_req, token) =>
    json(await makePortal().obtenerVista.ejecutar(token)),
  ),
};

export const portalSolicitudes = {
  POST: endpointPublico("crearOrden", async (req, token) => {
    const dto = solicitarServicioPortalSchema.parse(await readJson(req));
    return json(await makePortal().crearSolicitud.ejecutar(token, dto), 201);
  }),
};

export const portalValoraciones = {
  POST: endpointPublico("escritura", async (req, token) => {
    const dto = valorarServicioPortalSchema.parse(await readJson(req));
    return json(await makePortal().registrarValoracion.ejecutar(token, dto), 201);
  }),
};

export const portalReferidos = {
  POST: endpointPublico("escritura", async (req, token) => {
    const dto = recomendarPersonaPortalSchema.parse(await readJson(req));
    return json(await makePortal().registrarReferido.ejecutar(token, dto), 201);
  }),
};

export const clientePortalEnlaces = {
  GET: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    return json(await makePortal().listarEnlaces.ejecutar(id, actor));
  }),

  POST: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    const generado = await makePortal().generarEnlace.ejecutar(id, actor);
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "CREAR",
      modulo: MODULO_PORTAL,
      entidadTipo: "PortalToken",
      entidadId: generado.enlace.id,
      entidadEtiqueta: id,
      resumen: `Generó un enlace del portal para el cliente ${id}`,
      antes: null,
      despues: {
        clienteId: generado.enlace.clienteId,
        expiraEn: generado.enlace.expiraEn,
      },
      ip: extractClientIp(req),
    });
    return json(generado, 201);
  }),
};

export const portalTokenPorId = {
  DELETE: handle(async (req, ctx) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    const { id } = idParamSchema.parse(await ctx.params);
    await makePortal().revocarEnlace.ejecutar(id, actor);
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      accion: "ELIMINAR",
      modulo: MODULO_PORTAL,
      entidadTipo: "PortalToken",
      entidadId: id,
      entidadEtiqueta: id,
      resumen: `Revocó el enlace del portal ${id}`,
      antes: { activo: true },
      despues: { activo: false },
      ip: extractClientIp(req),
    });
    return json({ ok: true });
  }),
};
