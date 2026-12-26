import type { EstadoOrdenDominio } from "./order-status";
import type { OrdenRecord } from "./work-order";

/** Intervalo de fechas: `desde` incluido, `hasta` excluido. */
export interface RangoFechas {
  desde: Date;
  hasta: Date;
}

/** Condiciones de búsqueda de órdenes; todas las presentes deben cumplirse. */
export interface CriteriosOrdenes {
  /** Limita a las órdenes de un técnico por visibilidad del actor. */
  visiblePara?: string;
  texto?: string;
  estado?: EstadoOrdenDominio;
  /** Técnico asignado; `null` busca las que no tienen técnico. */
  tecnicoId?: string | null;
  /** Rangos que debe cumplir la fecha programada. */
  rangos?: RangoFechas[];
  sinProgramar?: boolean;
  /** Solo las que pidió el cliente desde el portal. */
  solicitadasPorCliente?: boolean;
}

/** Orden con los datos de cliente, sede, servicio y técnico ya cargados. */
export interface OrdenConRelaciones {
  orden: OrdenRecord;
  cliente: { nombre: string; telefono: string };
  sede: { nombre: string | null; direccion: string; municipio: string; linkMaps: string | null };
  servicioNombre: string;
  /** `null` si no hay técnico o fue eliminado. */
  tecnicoNombre: string | null;
}

export interface ResumenOrdenes {
  hoy: number;
  porConfirmar: number;
  /** Pedidas por clientes que siguen por confirmar. */
  solicitudesClientes: number;
  confirmadas: number;
  enEjecucion: number;
  valorCotizadoTotal: number;
}

/** Agregados históricos de órdenes; el valor neto es cotizado menos descuento, mínimo cero. */
export interface AgregadosOrdenes {
  porEstado: { estado: EstadoOrdenDominio; cantidad: number; valor: number }[];
  clientesAtendidos: number;
  ticket: { suma: number; cantidad: number };
  porServicio: { servicioId: string; nombre: string; ordenes: number; valor: number }[];
  activasSinTecnico: number;
}

/** Puerto de lectura para listados y agregados. Todo listado va por número descendente. */
export interface OrdenLecturaRepository {
  /** `total` cuenta todas las coincidencias, también si la página pedida no existe. */
  listarPagina(
    criterios: CriteriosOrdenes,
    ventana: { skip: number; take: number },
  ): Promise<{ ordenes: OrdenConRelaciones[]; total: number }>;
  /** Devuelve todas las coincidencias, sin límite. */
  listarCompleto(criterios: CriteriosOrdenes): Promise<OrdenConRelaciones[]>;
  contar(criterios: CriteriosOrdenes): Promise<number>;
  resumir(visiblePara: string | undefined, hoy: RangoFechas): Promise<ResumenOrdenes>;
  agregar(): Promise<AgregadosOrdenes>;
}
