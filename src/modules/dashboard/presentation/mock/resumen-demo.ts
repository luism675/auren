import type { EstadoOrden } from "@/modules/workorders/contracts";

export interface OrdenDelDia {
  id: string;
  numero: number;
  hora: string;
  estado: EstadoOrden;
  clienteNombre: string;
  servicioNombre: string;
  municipio: string;
  tecnicoNombre: string | null;
}

export interface ResumenDia {
  /** ISO de la fecha mostrada, anclada al mediodía de Bogotá. */
  fecha: string;
  total: number;
  pendientes: number;
  enProceso: number;
  finalizadas: number;
  canceladas: number;
  valor: number;
  cobrado: number;
  agenda: OrdenDelDia[];
}

export interface ConteoEstado {
  estado: EstadoOrden;
  cantidad: number;
  valor: number;
}

export interface ServicioDestacado {
  servicioId: string;
  nombre: string;
  ordenes: number;
  valor: number;
}

export interface ResumenTotal {
  ordenes: number;
  finalizadas: number;
  canceladas: number;
  valorCotizado: number;
  cobrado: number;
  porCobrar: number;
  clientesAtendidos: number;
  ticketPromedio: number;
  tasaFinalizacion: number;
  porEstado: ConteoEstado[];
  porServicio: ServicioDestacado[];
}

export interface AlertaResumen {
  id: string;
  tono: "info" | "warning" | "destructive";
  titulo: string;
  detalle: string;
  cantidad: number;
  monto: number | null;
  href: string;
  accion: string;
}

export interface ResumenVista {
  hoy: ResumenDia;
  total: ResumenTotal;
  alertas: AlertaResumen[];
}

const DIA_BOGOTA = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Hoy a la hora indicada, en hora de Colombia. */
function hoyA(hora: string): string {
  const clave = DIA_BOGOTA.format(new Date());
  return new Date(`${clave}T${hora}:00-05:00`).toISOString();
}

/**
 * Datos de ejemplo para revisar el diseño de la vista sin backend.
 * Se generan con fechas relativas a hoy para que la agenda siempre se vea viva.
 */
export function crearResumenDemo(): ResumenVista {
  const agenda: OrdenDelDia[] = [
    {
      id: "demo-1",
      numero: 1042,
      hora: "08:00",
      estado: "COMPLETADA",
      clienteNombre: "Panadería El Trigal",
      servicioNombre: "Desinfección de tanques de agua",
      municipio: "Bello",
      tecnicoNombre: "Carlos Ramírez",
    },
    {
      id: "demo-2",
      numero: 1043,
      hora: "09:30",
      estado: "EN_EJECUCION",
      clienteNombre: "Restaurante La Fogata",
      servicioNombre: "Fumigación comercial restaurantes",
      municipio: "Medellín",
      tecnicoNombre: "Julián Herrera",
    },
    {
      id: "demo-3",
      numero: 1044,
      hora: "14:30",
      estado: "CONFIRMADA",
      clienteNombre: "Camila Salazar Vélez",
      servicioNombre: "Fumigación general residencial",
      municipio: "Envigado",
      tecnicoNombre: "Andrés Gómez",
    },
    {
      id: "demo-4",
      numero: 1045,
      hora: "16:30",
      estado: "CONFIRMADA",
      clienteNombre: "Hotel Mirador del Parque",
      servicioNombre: "Control de roedores",
      municipio: "Medellín",
      tecnicoNombre: null,
    },
  ];

  return {
    hoy: {
      fecha: hoyA("12:00"),
      total: agenda.length,
      pendientes: 2,
      enProceso: 1,
      finalizadas: 1,
      canceladas: 0,
      valor: 920000,
      cobrado: 180000,
      agenda,
    },
    total: {
      ordenes: 128,
      finalizadas: 96,
      canceladas: 7,
      valorCotizado: 42680000,
      cobrado: 33250000,
      porCobrar: 4320000,
      clientesAtendidos: 68,
      ticketPromedio: 346000,
      tasaFinalizacion: 79,
      porEstado: [
        { estado: "POR_CONFIRMAR", cantidad: 6, valor: 1640000 },
        { estado: "CONFIRMADA", cantidad: 12, valor: 3480000 },
        { estado: "EN_EJECUCION", cantidad: 3, valor: 820000 },
        { estado: "COMPLETADA", cantidad: 96, valor: 33250000 },
        { estado: "CANCELADA", cantidad: 7, valor: 1260000 },
        { estado: "REPROGRAMADA", cantidad: 4, valor: 1120000 },
      ],
      porServicio: [
        {
          servicioId: "srv-1",
          nombre: "Fumigación general residencial",
          ordenes: 48,
          valor: 14560000,
        },
        {
          servicioId: "srv-2",
          nombre: "Fumigación comercial restaurantes",
          ordenes: 31,
          valor: 12400000,
        },
        { servicioId: "srv-3", nombre: "Control de roedores", ordenes: 18, valor: 5760000 },
        {
          servicioId: "srv-4",
          nombre: "Desinfección de tanques de agua",
          ordenes: 14,
          valor: 5320000,
        },
        {
          servicioId: "srv-5",
          nombre: "Control de termitas y comején",
          ordenes: 9,
          valor: 4640000,
        },
      ],
    },
    alertas: [
      {
        id: "cobros",
        tono: "warning",
        titulo: "Cobros pendientes",
        detalle: "4 servicios finalizados sin pago registrado",
        cantidad: 4,
        monto: 4320000,
        href: "/contabilidad",
        accion: "Ver caja",
      },
      {
        id: "por-vencer",
        tono: "destructive",
        titulo: "Clientes por vencer",
        detalle: "3 visitas vencidas de 10 por renovar",
        cantidad: 10,
        monto: null,
        href: "/retencion",
        accion: "Ver retención",
      },
      {
        id: "valoraciones",
        tono: "destructive",
        titulo: "Valoraciones sin atender",
        detalle: "3 clientes reportaron inconformidad o puntaje bajo",
        cantidad: 3,
        monto: null,
        href: "/retencion",
        accion: "Ver valoraciones",
      },
      {
        id: "sin-tecnico",
        tono: "info",
        titulo: "Órdenes sin técnico",
        detalle: "2 órdenes activas sin técnico asignado",
        cantidad: 2,
        monto: null,
        href: "/citas",
        accion: "Asignar técnico",
      },
    ],
  };
}
