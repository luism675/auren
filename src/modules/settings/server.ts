import { requireRole } from "@/modules/identity";
import { handle, json, readJson } from "@/shared/presentation/http";
import { makeSettings } from "./composition";
import { actualizarConfiguracionSchema, subirLogoSchema } from "./contracts";

export const configuracion = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    return json(await makeSettings().obtenerConfiguracion.ejecutar(actor));
  }),

  PATCH: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const dto = actualizarConfiguracionSchema.parse(await readJson(req));
    return json(await makeSettings().actualizarConfiguracion.ejecutar(dto, actor));
  }),
};

export const configuracionLogo = {
  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { dataUrl } = subirLogoSchema.parse(await readJson(req));
    return json(await makeSettings().subirLogo.ejecutar(dataUrl, actor));
  }),
};
