import type { Sede } from "./branch";
import type { Cliente, TipoClienteDominio } from "./customer";

/** Filtros del directorio de clientes; municipio y barrio deben coincidir en la misma sede. */
export interface CriterioClientes {
  texto: string;
  tipo: TipoClienteDominio | null;
  soloConsentimiento: boolean;
  municipio: string;
  barrio: string;
}

export interface ResumenClientes {
  total: number;
  personas: number;
  empresas: number;
  conConsentimiento: number;
}

/** Clientes por ubicación, agrupados sin tildes ni mayúsculas. */
export interface ConteoUbicaciones {
  municipios: { nombre: string; clientes: number }[];
  barrios: { nombre: string; municipio: string; clientes: number }[];
}

/** Puerto de persistencia de clientes y sus sedes. */
export interface ClienteRepository {
  guardar(cliente: Cliente): Promise<void>;
  buscarPorId(id: string): Promise<Cliente | null>;
  buscarPorSedeId(sedeId: string): Promise<{ cliente: Cliente; sede: Sede } | null>;
  /** Página de clientes activos, del más reciente al más antiguo; `total` cuenta todo lo filtrado. */
  listarPagina(
    criterio: CriterioClientes,
    rango: { skip: number; take: number },
  ): Promise<{ clientes: Cliente[]; total: number }>;
  resumir(): Promise<ResumenClientes>;
  contarPorUbicacion(): Promise<ConteoUbicaciones>;
  /** Compara solo los dígitos; `excluirId` omite al propio cliente al editarlo. */
  existePorTelefono(telefono: string, excluirId?: string): Promise<boolean>;
  listarCodigosReferido(): Promise<string[]>;
}
