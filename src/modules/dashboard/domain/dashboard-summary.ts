import { bogotaDayKey } from "@/shared/domain/bogota-date";
import type {
  DashboardCobros,
  DashboardOrdenes,
  DashboardOrdenItem,
  DashboardRetencionResumen,
} from "./dashboard-ports";
import type {
  AlertaResumenDominio,
  EstadoOrdenDashboard,
  OrdenDelDiaDominio,
  ResumenDashboardDominio,
  ResumenDiaDominio,
  ResumenTotalDominio,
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

function valorNetoOrden(orden: DashboardOrdenItem): number {
  return Math.max(0, (orden.valorCotizado ?? 0) - orden.descuentoValor);
}

function construirResumenDia(
  ordenes: DashboardOrdenes,
  cobros: DashboardCobros,
  hoyClave: string,
): ResumenDiaDominio {
  let pendientes = 0;
  let enProceso = 0;
  let finalizadas = 0;
  let canceladas = 0;
  let valor = 0;

  const agenda: OrdenDelDiaDominio[] = ordenes.agenda.map((orden) => {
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
      hora: orden.fechaProgramada ? HORA_BOGOTA.format(new Date(orden.fechaProgramada)) : "",
      estado: orden.estado,
      clienteNombre: orden.cliente.nombre,
      servicioNombre: orden.servicio.nombre,
      municipio: orden.sede.municipio,
      tecnicoNombre: orden.tecnico ? orden.tecnico.nombre : null,
    };
  });

  return {
    fecha: new Date(`${hoyClave}T12:00:00-05:00`).toISOString(),
    total: agenda.length,
    pendientes,
    enProceso,
    finalizadas,
    canceladas,
    valor,
    cobrado: cobros.cobradoEnRango,
    agenda,
  };
}

function construirResumenTotal(
  ordenes: DashboardOrdenes,
  cobros: DashboardCobros,
): ResumenTotalDominio {
  const porEstado = ESTADOS_FIJOS.map(
    (estado) =>
      ordenes.porEstado.find((e) => e.estado === estado) ?? { estado, cantidad: 0, valor: 0 },
  );
  const cantidadDe = (estado: EstadoOrdenDashboard) =>
    porEstado.find((e) => e.estado === estado)?.cantidad ?? 0;

  const total = porEstado.reduce((acc, e) => acc + e.cantidad, 0);
  const finalizadas = cantidadDe("COMPLETADA");
  const { suma, cantidad } = ordenes.ticket;

  return {
    ordenes: total,
    finalizadas,
    canceladas: cantidadDe("CANCELADA"),
    valorCotizado: porEstado
      .filter((e) => e.estado !== "CANCELADA")
      .reduce((acc, e) => acc + e.valor, 0),
    cobrado: cobros.cobrado,
    porCobrar: cobros.porCobrar,
    clientesAtendidos: ordenes.clientesAtendidos,
    ticketPromedio: cantidad > 0 ? Math.round(suma / cantidad) : 0,
    tasaFinalizacion: total > 0 ? Math.round((finalizadas / total) * 100) : 0,
    porEstado,
    porServicio: ordenes.porServicio,
  };
}

function construirAlertas(
  ordenes: DashboardOrdenes,
  cobros: DashboardCobros,
  retencion: DashboardRetencionResumen,
): AlertaResumenDominio[] {
  const alertas: AlertaResumenDominio[] = [];

  if (cobros.porCobrarCantidad > 0) {
    alertas.push({
      id: "cobros",
      tono: "warning",
      titulo: "Cobros pendientes",
      detalle:
        cobros.porCobrarCantidad === 1
          ? "1 servicio con saldo pendiente por cobrar"
          : `${cobros.porCobrarCantidad} servicios con saldo pendiente por cobrar`,
      cantidad: cobros.porCobrarCantidad,
      monto: cobros.porCobrar,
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

  const sinTecnicoCount = ordenes.activasSinTecnico;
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
  ordenes: DashboardOrdenes;
  cobros: DashboardCobros;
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
