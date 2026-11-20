import type { ConfiguracionEmpresaDto } from "./contracts";
import { obtenerConfiguracionMock } from "./infrastructure/mock-configuracion-store";

/** Puerto de solo lectura para consultar los datos y marca de la empresa desde otros slices. */
export interface ConfiguracionQuery {
  obtener(): Promise<ConfiguracionEmpresaDto>;
}

/** Fábrica en memoria de ConfiguracionQuery para desarrollo sin base de datos. */
export function makeMockConfiguracionQuery(): ConfiguracionQuery {
  return {
    async obtener() {
      return obtenerConfiguracionMock();
    },
  };
}
