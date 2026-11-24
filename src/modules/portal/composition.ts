import { makeServiciosQuery } from "@/modules/catalog";
import { makeConfiguracionQuery } from "@/modules/settings";
import { CrearSolicitudPortal } from "./application/create-portal-request";
import { ObtenerVistaPortal } from "./application/get-portal-view";
import { RegistrarValoracionPortal } from "./application/submit-portal-rating";
import { RegistrarReferidoPortal } from "./application/submit-portal-referral";
import { MockPortalRepository } from "./infrastructure/mock-portal-repository";

/** Fábrica principal de casos de uso del slice portal. */
export function makePortal() {
  const repo = new MockPortalRepository();
  const empresaQuery = makeConfiguracionQuery();
  const serviciosQuery = makeServiciosQuery();

  return {
    obtenerVista: new ObtenerVistaPortal(repo, empresaQuery, serviciosQuery),
    crearSolicitud: new CrearSolicitudPortal(repo, serviciosQuery),
    registrarValoracion: new RegistrarValoracionPortal(repo),
    registrarReferido: new RegistrarReferidoPortal(repo),
  };
}
