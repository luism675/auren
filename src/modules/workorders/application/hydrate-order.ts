import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import type { OrdenListaDto } from "../contracts";
import type { OrdenRecord } from "../domain/work-order";
import type { OrdenConRelaciones } from "../domain/work-order-read-repository";

export interface HidratacionOrdenDeps {
  clientes: ClientesQuery;
  servicios: ServiciosQuery;
  usuarios: UsuariosQuery;
}

/** Proyecta un registro interno de orden a su DTO de lectura cruzando puertos de consulta. */
export async function hidratarOrden(
  record: OrdenRecord,
  deps: HidratacionOrdenDeps,
): Promise<OrdenListaDto> {
  const [sedeMatch, servicio, tecnicoNombre] = await Promise.all([
    deps.clientes.obtenerSede(record.sedeId),
    deps.servicios.obtener(record.servicioId),
    record.tecnicoId ? deps.usuarios.obtenerNombre(record.tecnicoId) : Promise.resolve(null),
  ]);

  const clienteNombre = sedeMatch
    ? sedeMatch.cliente.tipo === "PERSONA"
      ? `${sedeMatch.cliente.nombre} ${sedeMatch.cliente.apellido ?? ""}`.trim()
      : sedeMatch.cliente.nombre
    : "Cliente no disponible";

  return proyectarOrden({
    orden: record,
    cliente: { nombre: clienteNombre, telefono: sedeMatch?.cliente.telefono ?? "" },
    sede: {
      nombre: sedeMatch?.sede.nombre ?? null,
      direccion: sedeMatch?.sede.direccion ?? "Sin dirección",
      municipio: sedeMatch?.sede.municipio ?? "",
      linkMaps: sedeMatch?.sede.linkMaps ?? null,
    },
    servicioNombre: servicio?.nombre ?? "Servicio",
    tecnicoNombre,
  });
}

/** Arma el DTO de lectura a partir de una orden con sus relaciones ya cargadas. */
export function proyectarOrden({
  orden: record,
  cliente,
  sede,
  servicioNombre,
  tecnicoNombre,
}: OrdenConRelaciones): OrdenListaDto {
  const totalFinal =
    record.valorCotizado !== null
      ? Math.max(0, record.valorCotizado - record.descuentoValor)
      : null;
  const saldoPendiente =
    totalFinal !== null ? Math.max(0, totalFinal - record.valorPagado) : null;

  return {
    id: record.id,
    numero: record.numero,
    estado: record.estado,
    fechaProgramada: record.fechaProgramada,
    inicioReal: record.inicioReal ?? null,
    finReal: record.finReal ?? null,
    inicioLat: record.inicioLat ?? null,
    inicioLng: record.inicioLng ?? null,
    inicioPrecisionM: record.inicioPrecisionM ?? null,
    finLat: record.finLat ?? null,
    finLng: record.finLng ?? null,
    finPrecisionM: record.finPrecisionM ?? null,
    valorCotizado: record.valorCotizado,
    descuentoValor: record.descuentoValor,
    totalFinal,
    cuponCodigo: record.cuponCodigo,
    metodoPagoAcordado: record.metodoPagoAcordado,
    estadoPago: record.estadoPago,
    valorPagado: record.valorPagado,
    saldoPendiente,
    observaciones: record.observaciones,
    observacionFinal: record.observacionFinal,
    notaPago: record.notaPago ?? null,
    proximaVisita: record.proximaVisita,
    ordenOrigenId: record.ordenOrigenId ?? null,
    solicitadaPorCliente: record.solicitadaPorCliente ?? false,
    createdAt: record.createdAt,
    cliente: { id: record.clienteId, ...cliente },
    sede: { id: record.sedeId, ...sede },
    servicio: { id: record.servicioId, nombre: servicioNombre },
    tecnico: record.tecnicoId
      ? { id: record.tecnicoId, nombre: tecnicoNombre ?? "Técnico" }
      : null,
  };
}
