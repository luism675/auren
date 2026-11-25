export interface PortalEmpresaInfo {
  nombre: string;
  telefono: string | null;
  correo: string | null;
  logoRuta: string | null;
  colorPrimario: string;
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
