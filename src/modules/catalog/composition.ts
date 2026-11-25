import { UuidGenerator } from "@/shared/application/id-generator";
import { CrearServicio } from "./application/create-service";
import { ListarServicios } from "./application/list-services";
import { ActualizarServicio } from "./application/update-service";
import type { ServicioDto } from "./contracts";
import { PrismaServicioRepository } from "./infrastructure/prisma-service-repository";

/** Puerto de solo lectura para consultar servicios desde otros slices. */
export interface ServiciosQuery {
  obtener(id: string): Promise<ServicioDto | null>;
  listarActivos(): Promise<ServicioDto[]>;
}

/** Fábrica principal de casos de uso del slice catalog. */
export function makeCatalog() {
  const repo = new PrismaServicioRepository();
  const ids = new UuidGenerator();

  return {
    crearServicio: new CrearServicio(repo, ids),
    actualizarServicio: new ActualizarServicio(repo),
    listarServicios: new ListarServicios(repo),
  };
}

/** Fábrica del puerto de consulta de servicios para otros slices. */
export function makeServiciosQuery(): ServiciosQuery {
  const repo = new PrismaServicioRepository();

  return {
    async obtener(id: string) {
      const servicio = await repo.buscarPorId(id);
      return servicio ? servicio.toDto() : null;
    },
    async listarActivos() {
      const items = await repo.listar({ estado: "ACTIVOS" });
      return items.map((servicio) => servicio.toDto());
    },
  };
}
