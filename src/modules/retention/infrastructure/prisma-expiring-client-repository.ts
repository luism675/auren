import { SystemClock, type Clock } from "@/shared/application/clock";
import { diferenciaDiasBogota, sumarDias } from "@/shared/domain/bogota-date";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { ClientePorVencer, type ClientePorVencerSnapshot } from "../domain/expiring-client";
import type {
  ClientePorVencerRepository,
  CriteriosBusquedaPorVencer,
} from "../domain/expiring-client-repository";
import { filterExpiringClients } from "./retention-filters";

function nombreCliente(cliente: {
  tipo: string;
  nombre: string;
  apellido: string | null;
}): string {
  if (cliente.tipo === "EMPRESA") return cliente.nombre.trim();
  return `${cliente.nombre} ${cliente.apellido ?? ""}`.trim();
}

/** Adaptador Prisma de solo lectura para órdenes próximas a vencerse o vencidas para refuerzo. */
export class PrismaClientePorVencerRepository implements ClientePorVencerRepository {
  constructor(private readonly clock: Clock = new SystemClock()) {}

  private async cargarTodos(): Promise<ClientePorVencerSnapshot[]> {
    const ahora = this.clock.ahora();
    const filas = await prisma.ordenServicio.findMany({
      where: {
        deletedAt: null,
        estado: { not: "CANCELADA" },
        proximaVisita: { not: null, lte: sumarDias(ahora, 30) },
        cliente: { deletedAt: null },
        refuerzos: { none: { deletedAt: null, estado: { not: "CANCELADA" } } },
      },
      include: {
        cliente: {
          select: {
            publicId: true,
            tipo: true,
            nombre: true,
            apellido: true,
            telefono: true,
            aceptaContacto: true,
          },
        },
        sede: { select: { direccion: true, municipio: true } },
        servicio: { select: { nombre: true } },
      },
      orderBy: { proximaVisita: "asc" },
    });

    return filas.flatMap((fila): ClientePorVencerSnapshot[] => {
      if (!fila.proximaVisita) return [];
      const ultimaVisita = (fila.finReal ?? fila.fechaProgramada ?? fila.createdAt).toISOString();
      return [
        {
          id: fila.publicId,
          ordenId: fila.publicId,
          ordenNumero: fila.numero,
          clienteId: fila.cliente.publicId,
          clienteNombre: nombreCliente(fila.cliente),
          clienteTelefono: fila.cliente.telefono,
          aceptaContacto: fila.cliente.aceptaContacto,
          sedeDireccion: fila.sede.direccion,
          municipio: fila.sede.municipio,
          servicioNombre: fila.servicio.nombre,
          ultimaVisita,
          proximaVisita: fila.proximaVisita.toISOString(),
          diasRestantes: diferenciaDiasBogota(fila.proximaVisita, ahora),
        },
      ];
    });
  }

  async listar(filtros: CriteriosBusquedaPorVencer = {}): Promise<ClientePorVencer[]> {
    const items = await this.cargarTodos();
    return filterExpiringClients(items, filtros).map((item) => ClientePorVencer.restaurar(item));
  }

  async listarTodos(): Promise<ClientePorVencer[]> {
    const items = await this.cargarTodos();
    return items.map((item) => ClientePorVencer.restaurar(item));
  }
}
