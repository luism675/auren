import { makeAuditoriaRecorder } from "@/modules/audit";
import { requireRole } from "@/modules/identity";
import { extractClientIp, handle, json, readJson } from "@/shared/presentation/http";
import { makeSettings } from "./composition";
import {
  actualizarConfiguracionSchema,
  subirLogoSchema,
  type ConfiguracionEmpresaDto,
} from "./contracts";

function snapshotConfiguracion(
  config: ConfiguracionEmpresaDto,
): Record<string, string | number | boolean | null> {
  return {
    nombre: config.nombre,
    nit: config.nit,
    telefono: config.telefono,
    correo: config.correo,
    direccion: config.direccion,
    logoRuta: config.logoRuta,
    colorPrimario: config.colorPrimario,
    diasVigenciaPortal: config.diasVigenciaPortal,
    politicaDatosUrl: config.politicaDatosUrl,
    correoHabeasData: config.correoHabeasData,
    avisoTratamientoDatos: config.avisoTratamientoDatos,
  };
}

export const configuracion = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR", "TECNICO"]);
    return json(await makeSettings().obtenerConfiguracion.ejecutar(actor));
  }),

  PATCH: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const dto = actualizarConfiguracionSchema.parse(await readJson(req));
    const settings = makeSettings();
    const antes = await settings.obtenerConfiguracion.ejecutar(actor);
    const despues = await settings.actualizarConfiguracion.ejecutar(dto, actor);
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      modulo: "configuracion",
      accion: "ACTUALIZAR",
      entidadTipo: "ConfiguracionEmpresa",
      entidadId: "1",
      entidadEtiqueta: despues.nombre,
      resumen: "Actualizó la configuración de la empresa",
      antes: snapshotConfiguracion(antes),
      despues: snapshotConfiguracion(despues),
      ip: extractClientIp(req),
    });
    return json(despues);
  }),
};

export const configuracionLogo = {
  POST: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN"]);
    const { dataUrl } = subirLogoSchema.parse(await readJson(req));
    const settings = makeSettings();
    const antes = await settings.obtenerConfiguracion.ejecutar(actor);
    const despues = await settings.subirLogo.ejecutar(dataUrl, actor);
    await makeAuditoriaRecorder().registrar({
      usuarioId: actor.id,
      usuarioRol: actor.rol,
      modulo: "configuracion",
      accion: "ACTUALIZAR",
      entidadTipo: "ConfiguracionEmpresa",
      entidadId: "1",
      entidadEtiqueta: despues.nombre,
      resumen: dataUrl
        ? "Actualizó el logotipo de la empresa"
        : "Eliminó el logotipo de la empresa",
      antes: snapshotConfiguracion(antes),
      despues: snapshotConfiguracion(despues),
      ip: extractClientIp(req),
    });
    return json(despues);
  }),
};
