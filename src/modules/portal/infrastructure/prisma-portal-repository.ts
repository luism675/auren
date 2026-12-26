import type { Clock } from "@/shared/application/clock";
import { SystemClock } from "@/shared/application/clock";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { Sha256TokenHasher } from "@/shared/infrastructure/security/sha256-token-hasher";
import {
  Portal,
  type PortalHistorialItemSnapshot,
  type PortalProximaVisitaSnapshot,
} from "../domain/portal";
import type { PortalRepository } from "../domain/portal-repository";

const ESTADOS_PROXIMA_VISITA = new Set([
  "POR_CONFIRMAR",
  "CONFIRMADA",
  "EN_EJECUCION",
  "REPROGRAMADA",
]);

const ETIQUETAS_ESTADO: Record<string, string> = {
  POR_CONFIRMAR: "Por confirmar",
  CONFIRMADA: "Programada",
  EN_EJECUCION: "En ejecución",
  REPROGRAMADA: "Reprogramada",
};

interface OrdenProyectada {
  publicId: string;
  numero: number;
  estado: string;
  fechaProgramada: Date | null;
  finReal: Date | null;
  proximaVisita: Date | null;
  createdAt: Date;
  refuerzos: { id: number }[];
  sede: { publicId: string; direccion: string; municipio: string };
  servicio: { publicId: string; nombre: string };
  tecnico: { nombre: string; apellido: string } | null;
  valoracion: { publicId: string } | null;
}

function fechaServicioOrden(orden: OrdenProyectada): Date {
  return orden.finReal ?? orden.fechaProgramada ?? orden.createdAt;
}

function nombreCliente(cliente: {
  tipo: string;
  nombre: string;
  apellido: string | null;
  razonSocial: string | null;
}): string {
  if (cliente.tipo === "EMPRESA") {
    return (cliente.razonSocial ?? cliente.nombre).trim();
  }
  return `${cliente.nombre} ${cliente.apellido ?? ""}`.trim();
}

function proyectarHistorial(
  completadas: OrdenProyectada[],
): PortalHistorialItemSnapshot[] {
  return completadas.map((orden) => ({
    ordenId: orden.publicId,
    ordenNumero: orden.numero,
    fechaServicio: fechaServicioOrden(orden).toISOString(),
    servicioNombre: orden.servicio.nombre,
    sedeDireccion: orden.sede.direccion,
    municipio: orden.sede.municipio,
    tecnicoNombre: orden.tecnico
      ? `${orden.tecnico.nombre} ${orden.tecnico.apellido}`.trim()
      : null,
    valorado: orden.valoracion !== null,
  }));
}

function proyectarProximaVisita(
  ordenes: OrdenProyectada[],
  completadas: OrdenProyectada[],
): PortalProximaVisitaSnapshot | null {
  const activa = ordenes.find((o) => ESTADOS_PROXIMA_VISITA.has(o.estado));
  if (activa) {
    return {
      ordenNumero: activa.numero,
      fechaProgramada: activa.fechaProgramada
        ? activa.fechaProgramada.toISOString()
        : null,
      servicioNombre: activa.servicio.nombre,
      sedeDireccion: activa.sede.direccion,
      municipio: activa.sede.municipio,
      estadoLabel: ETIQUETAS_ESTADO[activa.estado] ?? "Programada",
      porConfirmar: activa.estado === "POR_CONFIRMAR",
      refuerzo: null,
    };
  }

  const refuerzo = completadas.find(
    (o) => o.proximaVisita !== null && o.refuerzos.length === 0,
  );
  if (!refuerzo || !refuerzo.proximaVisita) return null;

  return {
    ordenNumero: refuerzo.numero,
    fechaProgramada: refuerzo.proximaVisita.toISOString(),
    servicioNombre: refuerzo.servicio.nombre,
    sedeDireccion: refuerzo.sede.direccion,
    municipio: refuerzo.sede.municipio,
    estadoLabel: "Recomendada",
    porConfirmar: true,
    refuerzo: {
      ordenId: refuerzo.publicId,
      sedeId: refuerzo.sede.publicId,
      servicioId: refuerzo.servicio.publicId,
    },
  };
}

/** Adaptador Prisma de solo lectura/registro de uso del portal por token hash. */
export class PrismaPortalRepository implements PortalRepository {
  constructor(
    private readonly tokenHasher: TokenHasher = new Sha256TokenHasher(),
    private readonly clock: Clock = new SystemClock(),
  ) {}

  async buscarPorToken(token: string): Promise<Portal | null> {
    const limpio = token.trim();
    if (!limpio) return null;

    const tokenHash = this.tokenHasher.hashear(limpio);
    const ahora = this.clock.ahora();

    const registro = await prisma.portalToken.findUnique({
      where: { tokenHash },
      include: {
        cliente: {
          include: {
            sedes: {
              where: { activa: true },
              orderBy: { createdAt: "asc" },
            },
            ordenes: {
              where: { deletedAt: null },
              include: {
                sede: true,
                servicio: true,
                tecnico: { select: { nombre: true, apellido: true } },
                refuerzos: {
                  where: { deletedAt: null, estado: { not: "CANCELADA" } },
                  select: { id: true },
                  take: 1,
                },
                valoracion: { select: { publicId: true } },
              },
              orderBy: [{ fechaProgramada: "asc" }, { createdAt: "desc" }],
            },
          },
        },
      },
    });

    if (
      !registro ||
      registro.revocadoEn !== null ||
      registro.expiraEn.getTime() <= ahora.getTime() ||
      registro.cliente.deletedAt !== null
    ) {
      return null;
    }

    await prisma.portalToken.update({
      where: { id: registro.id },
      data: { ultimoUsoEn: ahora },
    });

    const completadas = registro.cliente.ordenes
      .filter((o) => o.estado === "COMPLETADA")
      .sort(
        (a, b) => fechaServicioOrden(b).getTime() - fechaServicioOrden(a).getTime(),
      );

    const historial = proyectarHistorial(completadas);
    const sinValorar = historial.find((item) => !item.valorado);

    return Portal.restaurar({
      token: limpio,
      clienteId: registro.cliente.publicId,
      nombreCompleto: nombreCliente(registro.cliente),
      codigoReferido: registro.cliente.codigoReferido,
      aceptaContacto: registro.cliente.aceptaContacto,
      sedes: registro.cliente.sedes.map((s) => ({
        id: s.publicId,
        nombre: s.nombre,
        direccion: s.direccion,
        municipio: s.municipio,
      })),
      proximaVisita: proyectarProximaVisita(registro.cliente.ordenes, completadas),
      pendienteValoracion: sinValorar
        ? {
            ordenId: sinValorar.ordenId,
            ordenNumero: sinValorar.ordenNumero,
            servicioNombre: sinValorar.servicioNombre,
            fechaServicio: sinValorar.fechaServicio,
          }
        : null,
      historial,
    });
  }
}
