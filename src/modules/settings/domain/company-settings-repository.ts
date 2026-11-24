import type { ConfiguracionEmpresa } from "./company-settings";

/** Puerto de persistencia para la fila única de configuración de la empresa. */
export interface ConfiguracionRepository {
  obtener(): Promise<ConfiguracionEmpresa>;
  guardar(config: ConfiguracionEmpresa): Promise<void>;
}
