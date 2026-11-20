import type { ServicioDto } from "./contracts";
import {
  buscarServicioPorIdMock,
  listarServiciosMock,
} from "./infrastructure/mock-servicios";

/** Puerto de solo lectura para consultar servicios desde otros slices. */
export interface ServiciosQuery {
  obtener(id: string): Promise<ServicioDto | null>;
  listarActivos(): Promise<ServicioDto[]>;
}

/** Fábrica en memoria de ServiciosQuery para desarrollo sin base de datos. */
export function makeMockServiciosQuery(): ServiciosQuery {
  return {
    async obtener(id: string) {
      return buscarServicioPorIdMock(id);
    },
    async listarActivos() {
      return listarServiciosMock({ estado: "ACTIVOS" });
    },
  };
}
