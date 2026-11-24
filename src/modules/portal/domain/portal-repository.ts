import type { Portal } from "./portal";

/** Puerto: el dominio define qué necesita del almacenamiento del portal. */
export interface PortalRepository {
  buscarPorToken(token: string): Promise<Portal | null>;
  guardar(portal: Portal): Promise<void>;
  siguienteNumeroSolicitud(): Promise<number>;
}
