import { NotFoundError } from "@/shared/domain/errors";
import type { SolicitarServicioPortalDto } from "../contracts";
import type { PortalServiciosQuery } from "../domain/portal-ports";
import type { PortalRepository } from "../domain/portal-repository";
import { obtenerPortalPorToken } from "./resolve-portal";

export class CrearSolicitudPortal {
  constructor(
    private readonly repo: PortalRepository,
    private readonly serviciosQuery: PortalServiciosQuery,
  ) {}

  async ejecutar(
    token: string,
    dto: SolicitarServicioPortalDto,
  ): Promise<{ ordenNumero: number; mensaje: string }> {
    const portal = await obtenerPortalPorToken(this.repo, token);
    portal.buscarSede(dto.sedeId);

    const servicio = await this.serviciosQuery.obtener(dto.servicioId);
    if (!servicio) {
      throw new NotFoundError("No encontramos el servicio seleccionado");
    }

    const numero = await this.repo.siguienteNumeroSolicitud();
    portal.registrarSolicitud({
      ordenNumero: numero,
      sedeId: dto.sedeId,
      servicioNombre: servicio.nombre,
      fechaPreferida: dto.fechaPreferida,
    });
    await this.repo.guardar(portal);

    return {
      ordenNumero: numero,
      mensaje:
        "Su solicitud fue registrada. Nuestro equipo confirmará la visita muy pronto.",
    };
  }
}
