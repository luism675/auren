import { SystemClock } from "@/shared/application/clock";
import { makeFileStorage } from "@/shared/infrastructure/storage/file-storage-factory";
import { ObtenerConfiguracion } from "./application/get-settings";
import { ActualizarConfiguracion } from "./application/update-settings";
import { SubirLogo } from "./application/upload-logo";
import type { ConfiguracionEmpresaDto } from "./contracts";
import { PrismaConfiguracionRepository } from "./infrastructure/prisma-company-settings-repository";

/** Puerto de solo lectura para consultar los datos y marca de la empresa desde otros slices. */
export interface ConfiguracionQuery {
  obtener(): Promise<ConfiguracionEmpresaDto>;
}

/** Fábrica principal de casos de uso del slice settings. */
export function makeSettings() {
  const repo = new PrismaConfiguracionRepository();
  const clock = new SystemClock();
  const storage = makeFileStorage();

  return {
    obtenerConfiguracion: new ObtenerConfiguracion(repo),
    actualizarConfiguracion: new ActualizarConfiguracion(repo, clock),
    subirLogo: new SubirLogo(repo, storage, clock),
  };
}

/** Fábrica del puerto de consulta de configuración corporativa. */
export function makeConfiguracionQuery(): ConfiguracionQuery {
  const repo = new PrismaConfiguracionRepository();

  return {
    async obtener() {
      const config = await repo.obtener();
      return config.toDto();
    },
  };
}
