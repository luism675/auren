import { NotFoundError } from "@/shared/domain/errors";
import type { SolicitarServicioPortalDto } from "../contracts";
import type {
  PortalOrdenCommand,
  PortalServiciosQuery,
} from "../domain/portal-ports";
import type { PortalRepository } from "../domain/portal-repository";
import { obtenerPortalPorToken } from "./resolve-portal";

export class CrearSolicitudPortal {
  constructor(
    private readonly repo: PortalRepository,
    private readonly serviciosQuery: PortalServiciosQuery,
    private readonly ordenCommand: PortalOrdenCommand,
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

    const res = await this.ordenCommand.crearOrden({
      clienteId: portal.clienteId,
      sedeId: dto.sedeId,
      servicioId: dto.servicioId,
      fechaPreferida: dto.fechaPreferida.trim() || null,
      notas: dto.notas,
      ordenOrigenId: portal.ordenDelRefuerzo(dto.sedeId, dto.servicioId),
    });

    return {
      ordenNumero: res.ordenNumero,
      mensaje:
        "Su solicitud fue registrada. Nuestro equipo confirmará la visita muy pronto.",
    };
  }
}
