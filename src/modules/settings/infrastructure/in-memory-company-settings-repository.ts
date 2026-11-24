import {
  ConfiguracionEmpresa,
  type ConfiguracionEmpresaSnapshot,
} from "../domain/company-settings";
import type { ConfiguracionRepository } from "../domain/company-settings-repository";
import { SEED_CONFIGURACION } from "./company-settings-seed";

/** Solo para tests. */
export class InMemoryConfiguracionRepository implements ConfiguracionRepository {
  private snapshot: ConfiguracionEmpresaSnapshot;

  constructor(inicial: ConfiguracionEmpresaSnapshot = SEED_CONFIGURACION) {
    this.snapshot = { ...inicial };
  }

  async obtener(): Promise<ConfiguracionEmpresa> {
    return ConfiguracionEmpresa.restaurar(this.snapshot);
  }

  async guardar(config: ConfiguracionEmpresa): Promise<void> {
    this.snapshot = config.toDto();
  }
}
