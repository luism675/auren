import { bogotaDayKey } from "@/shared/domain/bogota-date";
import type {
  DashboardCobroItem,
  DashboardOrdenItem,
  DashboardRetencionResumen,
} from "./dashboard-ports";
import type {
  AlertaResumenDominio,
  ConteoEstadoDominio,
  EstadoOrdenDashboard,
  OrdenDelDiaDominio,
  ResumenDashboardDominio,
  ResumenDiaDominio,
  ResumenTotalDominio,
  ServicioDestacadoDominio,
} from "./dashboard-types";

const HORA_BOGOTA = new Intl.DateTimeFormat("es-CO", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Bogota",
});

const ESTADOS_FIJOS: readonly EstadoOrdenDashboard[] = [
  "POR_CONFIRMAR",
  "CONFIRMADA",
  "EN_EJECUCION",
  "COMPLETADA",
  "CANCELADA",
  "REPROGRAMADA",
];

function parsearFechaValida(raw: string | null): Date | null {
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function valorNetoOrden(orden: DashboardOrdenItem): number {
  return Math.max(0, (orden.valorCotizado ?? 0) - orden.descuentoValor);
}

function construirResumenDia(
  ordenes: readonly DashboardOrdenItem[],
  cobros: readonly DashboardCobroItem[],
  hoyClave: string,
): ResumenDiaDominio {
  const ordenesConFechaHoy: Array<{ orden: DashboardOrdenItem; fecha: Date }> = [];

  for (const orden of ordenes) {
    const fecha = parsearFechaValida(orden.fechaProgramada);
    if (fecha && bogotaDayKey(fecha) === hoyClave) {
      ordenesConFechaHoy.push({ orden, fecha });
    }
  }

  ordenesConFechaHoy.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());

  let pendientes = 0;
  let enProceso = 0;
  let finalizadas = 0;
  let canceladas = 0;
  let valor = 0;

  const agenda: OrdenDelDiaDominio[] = ordenesConFechaHoy.map(({ orden, fecha }) => {
    if (
      orden.estado === "POR_CONFIRMAR" ||
      orden.estado === "CONFIRMADA" ||
      orden.estado === "REPROGRAMADA"
    ) {
      pendientes += 1;
    } else if (orden.estado === "EN_EJECUCION") {
      enProceso += 1;
    } else if (orden.estado === "COMPLETADA") {
      finalizadas += 1;
    } else if (orden.estado === "CANCELADA") {
      canceladas += 1;
    }

    if (orden.estado !== "CANCELADA") {
      valor += valorNetoOrden(orden);
    }

    return {
      id: orden.id,
      numero: orden.numero,
      hora: HORA_BOGOTA.format(fecha),
      estado: orden.estado,
      clienteNombre: orden.cliente.nombre,
      servicioNombre: orden.servicio.nombre,
      municipio: orden.sede.municipio,
      tecnicoNombre: orden.tecnico ? orden.tecnico.nombre : null,
    };
  });

  const cobrado = cobros.reduce((acc, cobro) => {
    const fechaPago = parsearFechaValida(cobro.pagadoEn);
    if (fechaPago && bogotaDayKey(fechaPago) === hoyClave) {
      return acc + cobro.valorPagado;
    }
    return acc;
  }, 0);

  return {
    fecha: new Date(`${hoyClave}T12:00:00-05:00`).toISOString(),
    total: agenda.length,
    pendientes,
    enProceso,
    finalizadas,
    canceladas,
    valor,
    cobrado,
    agenda,
  };
}

function construirResumenTotal(
  ordenes: readonly DashboardOrdenItem[],
  cobros: readonly DashboardCobroItem[],
): ResumenTotalDominio {
  let finalizadas = 0;
  let canceladas = 0;
  let valorCotizado = 0;
  let sumaTicket = 0;
  let conteoTicket = 0;
  const clientesCompletados = new Set<string>();

  const mapaEstados = new Map<EstadoOrdenDashboard, ConteoEstadoDominio>(
    ESTADOS_FIJOS.map((estado) => [estado, { estado, cantidad: 0, valor: 0 }]),
  );
  const mapaServicios = new Map<string, ServicioDestacadoDominio>();

  for (const orden of ordenes) {
    const neto = valorNetoOrden(orden);
    const bucketEstado = mapaEstados.get(orden.estado);
    if (bucketEstado) {
      bucketEstado.cantidad += 1;
      if (orden.valorCotizado !== null) {
        bucketEstado.valor += neto;
      }
    }

    if (orden.estado === "COMPLETADA") {
      finalizadas += 1;
      clientesCompletados.add(orden.cliente.id);
    } else if (orden.estado === "CANCELADA") {
      canceladas += 1;
      continue;
    }

    if (orden.valorCotizado !== null) {
      valorCotizado += neto;
    }
    if (neto > 0) {
      sumaTicket += neto;
      conteoTicket += 1;
    }

    const actualServicio = mapaServicios.get(orden.servicio.id);
    if (actualServicio) {
      actualServicio.ordenes += 1;
      actualServicio.valor += neto;
    } else {
      mapaServicios.set(orden.servicio.id, {
        servicioId: orden.servicio.id,
        nombre: orden.servicio.nombre,
        ordenes: 1,
        valor: neto,
      });
    }
  }

  const cobrado = cobros.reduce((acc, c) => acc + c.valorPagado, 0);
  const porCobrar = cobros
    .filter((c) => c.estadoCaja === "PENDIENTE" || c.estadoCaja === "PARCIAL")
    .reduce((acc, c) => acc + c.saldoPendiente, 0);

  const porServicio = Array.from(mapaServicios.values())
    .sort((a, b) => b.valor - a.valor)
    .slice(0, 5);

  return {
    ordenes: ordenes.length,
    finalizadas,
    canceladas,
    valorCotizado,
    cobrado,
    porCobrar,
    clientesAtendidos: clientesCompletados.size,
    ticketPromedio: conteoTicket > 0 ? Math.round(sumaTicket / conteoTicket) : 0,
    tasaFinalizacion: ordenes.length > 0 ? Math.round((finalizadas / ordenes.length) * 100) : 0,
    porEstado: ESTADOS_FIJOS.map((estado) => mapaEstados.get(estado)!),
    porServicio,
  };
}

function construirAlertas(
  ordenes: readonly DashboardOrdenItem[],
  cobros: readonly DashboardCobroItem[],
  retencion: DashboardRetencionResumen,
): AlertaResumenDominio[] {
  const alertas: AlertaResumenDominio[] = [];

  const cobrosPendientes = cobros.filter(
    (c) => c.estadoCaja === "PENDIENTE" || c.estadoCaja === "PARCIAL",
  );
  if (cobrosPendientes.length > 0) {
    const totalPendiente = cobrosPendientes.reduce((acc, c) => acc + c.saldoPendiente, 0);
    alertas.push({
      id: "cobros",
      tono: "warning",
      titulo: "Cobros pendientes",
      detalle:
        cobrosPendientes.length === 1
          ? "1 servicio con saldo pendiente por cobrar"
          : `${cobrosPendientes.length} servicios con saldo pendiente por cobrar`,
      cantidad: cobrosPendientes.length,
      monto: totalPendiente,
      href: "/contabilidad",
      accion: "Ver caja",
    });
  }

  if (retencion.porVencerTotal > 0) {
    const detalle =
      retencion.vencidosCount > 0
        ? `${retencion.vencidosCount} ${retencion.vencidosCount === 1 ? "visita vencida" : "visitas vencidas"} de ${retencion.porVencerTotal} por renovar`
        : `${retencion.porVencerTotal} ${retencion.porVencerTotal === 1 ? "cliente próximo a renovar" : "clientes próximos a renovar"}`;
    alertas.push({
      id: "por-vencer",
      tono: retencion.vencidosCount > 0 ? "destructive" : "warning",
      titulo: "Clientes por vencer",
      detalle,
      cantidad: retencion.porVencerTotal,
      monto: null,
      href: "/retencion",
      accion: "Ver retención",
    });
  }

  if (retencion.inconformesSinAtender > 0) {
    alertas.push({
      id: "valoraciones",
      tono: "destructive",
      titulo: "Valoraciones sin atender",
      detalle:
        retencion.inconformesSinAtender === 1
          ? "1 cliente reportó inconformidad o puntaje bajo"
          : `${retencion.inconformesSinAtender} clientes reportaron inconformidad o puntaje bajo`,
      cantidad: retencion.inconformesSinAtender,
      monto: null,
      href: "/retencion",
      accion: "Ver valoraciones",
    });
  }

  const sinTecnicoCount = ordenes.filter(
    (o) =>
      o.tecnico === null &&
      (o.estado === "POR_CONFIRMAR" ||
        o.estado === "CONFIRMADA" ||
        o.estado === "REPROGRAMADA"),
  ).length;
  if (sinTecnicoCount > 0) {
    alertas.push({
      id: "sin-tecnico",
      tono: "info",
      titulo: "Órdenes sin técnico",
      detalle:
        sinTecnicoCount === 1
          ? "1 orden activa sin técnico asignado"
          : `${sinTecnicoCount} órdenes activas sin técnico asignado`,
      cantidad: sinTecnicoCount,
      monto: null,
      href: "/citas",
      accion: "Asignar técnico",
    });
  }

  return alertas;
}

/** Construye el resumen operativo del día, acumulado histórico y alertas accionables. */
export function construirResumenDashboard({
  ordenes,
  cobros,
  retencion,
  ahora,
}: {
  ordenes: readonly DashboardOrdenItem[];
  cobros: readonly DashboardCobroItem[];
  retencion: DashboardRetencionResumen;
  ahora: Date;
}): ResumenDashboardDominio {
  const hoyClave = bogotaDayKey(ahora);

  return {
    hoy: construirResumenDia(ordenes, cobros, hoyClave),
    total: construirResumenTotal(ordenes, cobros),
    alertas: construirAlertas(ordenes, cobros, retencion),
  };
}
