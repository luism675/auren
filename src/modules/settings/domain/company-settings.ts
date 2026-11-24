import { ValidationError } from "@/shared/domain/errors";

export interface ConfiguracionEmpresaSnapshot {
  id: number;
  nombre: string;
  nit: string | null;
  telefono: string | null;
  correo: string | null;
  direccion: string | null;
  logoRuta: string | null;
  colorPrimario: string;
  textoCertificado: string | null;
  diasVigenciaPortal: number;
  politicaDatosUrl: string | null;
  correoHabeasData: string | null;
  avisoTratamientoDatos: string | null;
  updatedAt: string;
}

export interface CambiosConfiguracion {
  nombre: string;
  nit: string;
  telefono: string;
  correo: string;
  direccion: string;
  colorPrimario: string;
  textoCertificado: string;
  diasVigenciaPortal: number;
  politicaDatosUrl: string;
  correoHabeasData: string;
  avisoTratamientoDatos: string;
}

const HEX_COLOR_VALIDO = /^#[0-9A-Fa-f]{6}$/;

function soloDigitosOpcional(valor: string): string | null {
  const digits = valor.replace(/\D/g, "");
  return digits.length > 0 ? digits : null;
}

function textoOpcional(valor: string): string | null {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

/** Entidad singleton (id = 1) de la configuración corporativa y de Ley 1581. */
export class ConfiguracionEmpresa {
  private constructor(private readonly props: ConfiguracionEmpresaSnapshot) {}

  static restaurar(props: ConfiguracionEmpresaSnapshot): ConfiguracionEmpresa {
    return new ConfiguracionEmpresa({ ...props });
  }

  get logoRuta(): string | null {
    return this.props.logoRuta;
  }

  actualizar(cambios: CambiosConfiguracion, ahora: Date): void {
    const nombre = cambios.nombre.trim();
    if (nombre.length < 2) {
      throw new ValidationError("El nombre de la empresa debe tener al menos 2 caracteres");
    }

    const color = cambios.colorPrimario.trim().toUpperCase();
    if (!HEX_COLOR_VALIDO.test(color)) {
      throw new ValidationError("El color primario debe ser un hexadecimal válido");
    }

    if (
      !Number.isInteger(cambios.diasVigenciaPortal) ||
      cambios.diasVigenciaPortal < 1 ||
      cambios.diasVigenciaPortal > 365
    ) {
      throw new ValidationError("La vigencia del portal debe estar entre 1 y 365 días");
    }

    this.props.nombre = nombre;
    this.props.nit = textoOpcional(cambios.nit);
    this.props.telefono = soloDigitosOpcional(cambios.telefono);
    this.props.correo = textoOpcional(cambios.correo);
    this.props.direccion = textoOpcional(cambios.direccion);
    this.props.colorPrimario = color;
    this.props.textoCertificado = textoOpcional(cambios.textoCertificado);
    this.props.diasVigenciaPortal = cambios.diasVigenciaPortal;
    this.props.politicaDatosUrl = textoOpcional(cambios.politicaDatosUrl);
    this.props.correoHabeasData = textoOpcional(cambios.correoHabeasData);
    this.props.avisoTratamientoDatos = textoOpcional(cambios.avisoTratamientoDatos);
    this.props.updatedAt = ahora.toISOString();
  }

  actualizarLogo(logoRuta: string | null, ahora: Date): void {
    this.props.logoRuta = logoRuta;
    this.props.updatedAt = ahora.toISOString();
  }

  toDto(): ConfiguracionEmpresaSnapshot {
    return { ...this.props };
  }
}
