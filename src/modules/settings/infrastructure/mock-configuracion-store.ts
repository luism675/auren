import type { ActualizarConfiguracionDto, ConfiguracionEmpresaDto } from "../contracts";

const SEED_CONFIGURACION: ConfiguracionEmpresaDto = {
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
  updatedAt: new Date().toISOString(),
};

const globalStore = globalThis as unknown as {
  __mockConfiguracion?: ConfiguracionEmpresaDto;
};

function getConfigStore(): ConfiguracionEmpresaDto {
  if (!globalStore.__mockConfiguracion) {
    globalStore.__mockConfiguracion = { ...SEED_CONFIGURACION };
  }
  return globalStore.__mockConfiguracion;
}

function soloDigitosOpcional(valor: string): string | null {
  const digits = valor.replace(/\D/g, "");
  return digits.length > 0 ? digits : null;
}

function textoOpcional(valor: string): string | null {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

export function obtenerConfiguracionMock(): ConfiguracionEmpresaDto {
  return { ...getConfigStore() };
}

export function actualizarConfiguracionMock(
  dto: ActualizarConfiguracionDto,
): ConfiguracionEmpresaDto {
  const actual = getConfigStore();
  const actualizada: ConfiguracionEmpresaDto = {
    ...actual,
    nombre: dto.nombre.trim(),
    nit: textoOpcional(dto.nit),
    telefono: soloDigitosOpcional(dto.telefono),
    correo: textoOpcional(dto.correo),
    direccion: textoOpcional(dto.direccion),
    colorPrimario: dto.colorPrimario.trim().toUpperCase(),
    textoCertificado: textoOpcional(dto.textoCertificado),
    diasVigenciaPortal: dto.diasVigenciaPortal,
    politicaDatosUrl: textoOpcional(dto.politicaDatosUrl),
    correoHabeasData: textoOpcional(dto.correoHabeasData),
    avisoTratamientoDatos: textoOpcional(dto.avisoTratamientoDatos),
    updatedAt: new Date().toISOString(),
  };

  globalStore.__mockConfiguracion = actualizada;
  return { ...actualizada };
}

export function actualizarLogoMock(dataUrl: string): ConfiguracionEmpresaDto {
  const actual = getConfigStore();
  const actualizada: ConfiguracionEmpresaDto = {
    ...actual,
    logoRuta: dataUrl.trim() ? dataUrl.trim() : null,
    updatedAt: new Date().toISOString(),
  };

  globalStore.__mockConfiguracion = actualizada;
  return { ...actualizada };
}
