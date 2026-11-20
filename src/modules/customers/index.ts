import type { ClienteResumenDto, SedeDto } from "./contracts";
import {
  buscarClientePorId,
  buscarSedePorId,
  existeTelefonoMock,
} from "./infrastructure/mock-clientes-store";

/** Puerto de solo lectura para consultar clientes y sedes desde otros slices. */
export interface ClientesQuery {
  obtenerResumen(id: string): Promise<ClienteResumenDto | null>;
  existePorTelefono(telefono: string): Promise<boolean>;
  obtenerSede(sedeId: string): Promise<{ cliente: ClienteResumenDto; sede: SedeDto } | null>;
}

/** Fábrica en memoria de ClientesQuery para desarrollo sin base de datos. */
export function makeMockClientesQuery(): ClientesQuery {
  return {
    async obtenerResumen(id: string) {
      return buscarClientePorId(id);
    },
    async existePorTelefono(telefono: string) {
      return existeTelefonoMock(telefono);
    },
    async obtenerSede(sedeId: string) {
      return buscarSedePorId(sedeId);
    },
  };
}
