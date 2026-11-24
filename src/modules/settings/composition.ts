import { SystemClock } from "@/shared/application/clock";
import { InlineFileStorage } from "@/shared/infrastructure/storage/inline-file-storage";
import { ObtenerConfiguracion } from "./application/get-settings";
import { ActualizarConfiguracion } from "./application/update-settings";
import { SubirLogo } from "./application/upload-logo";
import type { ConfiguracionEmpresaDto } from "./contracts";
import { MockConfiguracionRepository } from "./infrastructure/mock-company-settings-repository";

/** Puerto de solo lectura para consultar los datos y marca de la empresa desde otros slices. */
export interface ConfiguracionQuery {
  obtener(): Promise<ConfiguracionEmpresaDto>;
}

/** Fábrica principal de casos de uso del slice settings. */
export function makeSettings() {
  const repo = new MockConfiguracionRepository();
  const clock = new SystemClock();
  const storage = new InlineFileStorage();

  return {
    obtenerConfiguracion: new ObtenerConfiguracion(repo),
    actualizarConfiguracion: new ActualizarConfiguracion(repo, clock),
    subirLogo: new SubirLogo(repo, storage, clock),
  };
}

/** Fábrica del puerto de consulta de configuración corporativa. */
export function makeConfiguracionQuery(): ConfiguracionQuery {
  const repo = new MockConfiguracionRepository();

  return {
    async obtener() {
      const config = await repo.obtener();
      return config.toDto();
    },
  };
}
