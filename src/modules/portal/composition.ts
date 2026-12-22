import { makeServiciosQuery } from "@/modules/catalog";
import { makeClientesQuery } from "@/modules/customers";
import { makeRetencionComandos } from "@/modules/retention";
import { makeConfiguracionQuery } from "@/modules/settings";
import { makeCrearOrdenDesdePortal } from "@/modules/workorders";
import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { Sha256TokenHasher } from "@/shared/infrastructure/security/sha256-token-hasher";
import { CrearSolicitudPortal } from "./application/create-portal-request";
import { GenerarEnlacePortal } from "./application/generate-portal-link";
import { ObtenerVistaPortal } from "./application/get-portal-view";
import { LimitarSolicitudesPortal } from "./application/limit-portal-requests";
import { ListarEnlacesPortal } from "./application/list-portal-links";
import { RevocarEnlacePortal } from "./application/revoke-portal-link";
import { RegistrarValoracionPortal } from "./application/submit-portal-rating";
import { RegistrarReferidoPortal } from "./application/submit-portal-referral";
import type {
  PortalClienteQuery,
  PortalOrdenCommand,
  PortalRetencionCommand,
} from "./domain/portal-ports";
import { CryptoPortalTokenGenerator } from "./infrastructure/crypto-portal-token-generator";
import { InMemoryRequestRateLimiter } from "./infrastructure/in-memory-request-rate-limiter";
import { PrismaPortalRepository } from "./infrastructure/prisma-portal-repository";
import { PrismaPortalTokenRepository } from "./infrastructure/prisma-portal-token-repository";

/** Fábrica principal de casos de uso del slice portal. */
export function makePortal() {
  const clock = new SystemClock();
  const ids = new UuidGenerator();
  const tokenHasher = new Sha256TokenHasher();
  const tokenGenerator = new CryptoPortalTokenGenerator();

  const repo = new PrismaPortalRepository(tokenHasher, clock);
  const tokensRepo = new PrismaPortalTokenRepository();

  const empresaQuery = makeConfiguracionQuery();
  const serviciosQuery = makeServiciosQuery();
  const clientes = makeClientesQuery();
  const crearOrdenDesdePortal = makeCrearOrdenDesdePortal();
  const retencionComandos = makeRetencionComandos();

  const clienteQuery: PortalClienteQuery = {
    async existeCliente(clienteId: string) {
      return (await clientes.obtenerResumen(clienteId)) !== null;
    },
  };

  const ordenCommand: PortalOrdenCommand = {
    async crearOrden(input) {
      const res = await crearOrdenDesdePortal.ejecutar(input);
      return { ordenId: res.ordenId, ordenNumero: res.ordenNumero };
    },
  };

  const retencionCommand: PortalRetencionCommand = {
    async registrarValoracion(input) {
      await retencionComandos.registrarValoracion(input);
    },
    async registrarReferido(input) {
      await retencionComandos.registrarReferido(input);
    },
  };

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";

  return {
    limitarSolicitudes: new LimitarSolicitudesPortal(
      new InMemoryRequestRateLimiter(),
      tokenHasher,
      clock,
    ),
    obtenerVista: new ObtenerVistaPortal(repo, empresaQuery, serviciosQuery),
    crearSolicitud: new CrearSolicitudPortal(repo, serviciosQuery, ordenCommand),
    registrarValoracion: new RegistrarValoracionPortal(repo, retencionCommand),
    registrarReferido: new RegistrarReferidoPortal(repo, retencionCommand),
    generarEnlace: new GenerarEnlacePortal(
      tokensRepo,
      clienteQuery,
      empresaQuery,
      tokenGenerator,
      tokenHasher,
      ids,
      clock,
      appUrl,
    ),
    listarEnlaces: new ListarEnlacesPortal(tokensRepo, clienteQuery, clock),
    revocarEnlace: new RevocarEnlacePortal(tokensRepo, clock),
  };
}
