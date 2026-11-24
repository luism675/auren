import {
  ConfiguracionEmpresa,
  type ConfiguracionEmpresaSnapshot,
} from "../domain/company-settings";
import type { ConfiguracionRepository } from "../domain/company-settings-repository";
import { SEED_CONFIGURACION } from "./company-settings-seed";

const globalStore = globalThis as unknown as {
  __aurenConfiguracionRepo?: ConfiguracionEmpresaSnapshot;
};

function getSnapshot(): ConfiguracionEmpresaSnapshot {
  globalStore.__aurenConfiguracionRepo ??= { ...SEED_CONFIGURACION };
  return globalStore.__aurenConfiguracionRepo;
}

/** Adaptador de demostración: mismo puerto que el repositorio de Prisma. */
export class MockConfiguracionRepository implements ConfiguracionRepository {
  async obtener(): Promise<ConfiguracionEmpresa> {
    return ConfiguracionEmpresa.restaurar(getSnapshot());
  }

  async guardar(config: ConfiguracionEmpresa): Promise<void> {
    globalStore.__aurenConfiguracionRepo = config.toDto();
  }
}
