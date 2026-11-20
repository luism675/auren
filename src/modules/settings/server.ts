import { handle, json, readJson } from "@/shared/presentation/http";
import { actualizarConfiguracionSchema, subirLogoSchema } from "./contracts";
import {
  actualizarConfiguracionMock,
  actualizarLogoMock,
  obtenerConfiguracionMock,
} from "./infrastructure/mock-configuracion-store";

export const configuracion = {
  GET: handle(async () => {
    return json(obtenerConfiguracionMock());
  }),

  PATCH: handle(async (req) => {
    const dto = actualizarConfiguracionSchema.parse(await readJson(req));
    return json(actualizarConfiguracionMock(dto));
  }),
};

export const configuracionLogo = {
  POST: handle(async (req) => {
    const { dataUrl } = subirLogoSchema.parse(await readJson(req));
    return json(actualizarLogoMock(dataUrl));
  }),
};
