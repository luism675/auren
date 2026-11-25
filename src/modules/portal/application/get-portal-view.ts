import type { PortalVistaDto } from "../contracts";
import type {
  PortalEmpresaQuery,
  PortalServiciosQuery,
} from "../domain/portal-ports";
import type { PortalRepository } from "../domain/portal-repository";
import { obtenerPortalPorToken } from "./resolve-portal";

export class ObtenerVistaPortal {
  constructor(
    private readonly repo: PortalRepository,
    private readonly empresaQuery: PortalEmpresaQuery,
    private readonly serviciosQuery: PortalServiciosQuery,
  ) {}

  async ejecutar(token: string): Promise<PortalVistaDto> {
    const portal = await obtenerPortalPorToken(this.repo, token);
    const [config, servicios] = await Promise.all([
      this.empresaQuery.obtener(),
      this.serviciosQuery.listarActivos(),
    ]);
    const snapshot = portal.toDto();

    return {
      cliente: {
        nombreCompleto: snapshot.nombreCompleto,
        codigoReferido: snapshot.codigoReferido,
        aceptaContacto: snapshot.aceptaContacto,
        sedes: snapshot.sedes,
      },
      empresa: {
        nombre: config.nombre,
        telefono: config.telefono,
        correo: config.correo,
        logoRuta: config.logoRuta,
        colorPrimario: config.colorPrimario,
        politicaDatosUrl: config.politicaDatosUrl,
        correoHabeasData: config.correoHabeasData,
        avisoTratamientoDatos: config.avisoTratamientoDatos,
      },
      proximaVisita: snapshot.proximaVisita,
      pendienteValoracion: snapshot.pendienteValoracion,
      historial: snapshot.historial,
      serviciosDisponibles: servicios.map((s) => ({
        id: s.id,
        nombre: s.nombre,
        precioMinM2: s.precioMinM2,
        precioMaxM2: s.precioMaxM2,
      })),
    };
  }
}
