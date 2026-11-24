import type { ConfiguracionEmpresaSnapshot } from "../domain/company-settings";

export const SEED_CONFIGURACION: ConfiguracionEmpresaSnapshot = {
  id: 1,
  nombre: "Auren Control de Plagas S.A.S.",
  nit: "901.482.910-4",
  telefono: "3005148899",
  correo: "contacto@aurencontrol.co",
  direccion: "Carrera 43A # 14-109, Medellín",
  logoRuta: null,
  colorPrimario: "#0F3D2E",
  textoCertificado: null,
  diasVigenciaPortal: 30,
  politicaDatosUrl: null,
  correoHabeasData: "datos@aurencontrol.co",
  avisoTratamientoDatos:
    "Esta empresa es la única responsable del tratamiento de sus datos personales para la prestación del servicio, recordatorios de refuerzo y programa de referidos (Ley 1581 de 2012). Puede consultar, actualizar o suprimir sus datos escribiendo al canal de Hábeas Data.",
  updatedAt: "2026-11-01T12:00:00.000Z",
};
