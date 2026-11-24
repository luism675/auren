import { handle, json, readJson, type Handler } from "@/shared/presentation/http";
import { makePortal } from "./composition";
import {
  recomendarPersonaPortalSchema,
  solicitarServicioPortalSchema,
  valorarServicioPortalSchema,
} from "./contracts";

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

export const portalVista = {
  GET: withNoReferrer(
    handle(async (_req, ctx) => {
      const { token } = await ctx.params;
      return json(await makePortal().obtenerVista.ejecutar(token ?? ""));
    }),
  ),
};

export const portalSolicitudes = {
  POST: withNoReferrer(
    handle(async (req, ctx) => {
      const { token } = await ctx.params;
      const dto = solicitarServicioPortalSchema.parse(await readJson(req));
      return json(
        await makePortal().crearSolicitud.ejecutar(token ?? "", dto),
        201,
      );
    }),
  ),
};

export const portalValoraciones = {
  POST: withNoReferrer(
    handle(async (req, ctx) => {
      const { token } = await ctx.params;
      const dto = valorarServicioPortalSchema.parse(await readJson(req));
      return json(
        await makePortal().registrarValoracion.ejecutar(token ?? "", dto),
        201,
      );
    }),
  ),
};

export const portalReferidos = {
  POST: withNoReferrer(
    handle(async (req, ctx) => {
      const { token } = await ctx.params;
      const dto = recomendarPersonaPortalSchema.parse(await readJson(req));
      return json(
        await makePortal().registrarReferido.ejecutar(token ?? "", dto),
        201,
      );
    }),
  ),
};
