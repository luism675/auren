export interface PortalEmpresaInfo {
  nombre: string;
  telefono: string | null;
  correo: string | null;
  logoRuta: string | null;
  colorPrimario: string;
  diasVigenciaPortal?: number;
  politicaDatosUrl: string | null;
  correoHabeasData: string | null;
  avisoTratamientoDatos: string | null;
}

export interface PortalServicioInfo {
  id: string;
  nombre: string;
  precioMinM2: number | null;
  precioMaxM2: number | null;
}

/** Puerto de lectura de datos corporativos necesarios para el portal. */
export interface PortalEmpresaQuery {
  obtener(): Promise<PortalEmpresaInfo>;
}

/** Puerto de lectura de servicios del catálogo disponibles para el portal. */
export interface PortalServiciosQuery {
  obtener(id: string): Promise<PortalServicioInfo | null>;
  listarActivos(): Promise<PortalServicioInfo[]>;
}

/** Puerto de comando para crear órdenes solicitadas desde el portal. */
export interface PortalOrdenCommand {
  crearOrden(input: {
    clienteId: string;
    sedeId: string;
    servicioId: string;
    fechaPreferida: string | null;
    notas: string;
    ordenOrigenId: string | null;
  }): Promise<{ ordenId: string; ordenNumero: number }>;
}

/** Puerto de comando para registrar valoraciones y referidos en retención. */
export interface PortalRetencionCommand {
  registrarValoracion(input: {
    ordenId: string;
    conforme: boolean;
    puntaje: number;
    comentario: string;
  }): Promise<void>;
  registrarReferido(input: {
    referidorId: string;
    nombre: string;
    telefono: string;
  }): Promise<void>;
}

/** Puerto de consulta para verificar la existencia de un cliente activo. */
export interface PortalClienteQuery {
  existeCliente(clienteId: string): Promise<boolean>;
}

/** Puerto generador de tokens opacos de acceso al portal. */
export interface PortalTokenGenerator {
  generar(): string;
}
