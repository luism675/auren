import type {
  ActualizarConfiguracionInput,
  ConfiguracionEmpresaDto,
} from "../../contracts";

export type SeccionConfiguracion = "empresa" | "marca" | "legal";

export const MAX_LOGO_BYTES = 2 * 1024 * 1024;

export const ALLOWED_LOGO_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

export const TAB_POR_CAMPO: Record<
  keyof ActualizarConfiguracionInput,
  SeccionConfiguracion
> = {
  nombre: "empresa",
  nit: "empresa",
  telefono: "empresa",
  correo: "empresa",
  direccion: "empresa",
  colorPrimario: "marca",
  diasVigenciaPortal: "legal",
  politicaDatosUrl: "legal",
  correoHabeasData: "legal",
  avisoTratamientoDatos: "legal",
};

export function toFormValues(
  config: ConfiguracionEmpresaDto,
): ActualizarConfiguracionInput {
  return {
    nombre: config.nombre,
    nit: config.nit ?? "",
    telefono: config.telefono ?? "",
    correo: config.correo ?? "",
    direccion: config.direccion ?? "",
    colorPrimario: config.colorPrimario,
    diasVigenciaPortal: config.diasVigenciaPortal,
    politicaDatosUrl: config.politicaDatosUrl ?? "",
    correoHabeasData: config.correoHabeasData ?? "",
    avisoTratamientoDatos: config.avisoTratamientoDatos ?? "",
  };
}

export function mergeWatchedValues(
  watched: Partial<ActualizarConfiguracionInput>,
  defaults: ActualizarConfiguracionInput,
): ActualizarConfiguracionInput {
  return {
    nombre: watched.nombre ?? defaults.nombre,
    nit: watched.nit ?? defaults.nit,
    telefono: watched.telefono ?? defaults.telefono,
    correo: watched.correo ?? defaults.correo,
    direccion: watched.direccion ?? defaults.direccion,
    colorPrimario: watched.colorPrimario ?? defaults.colorPrimario,
    diasVigenciaPortal: watched.diasVigenciaPortal ?? defaults.diasVigenciaPortal,
    politicaDatosUrl: watched.politicaDatosUrl ?? defaults.politicaDatosUrl,
    correoHabeasData: watched.correoHabeasData ?? defaults.correoHabeasData,
    avisoTratamientoDatos:
      watched.avisoTratamientoDatos ?? defaults.avisoTratamientoDatos,
  };
}

export function sonValoresIguales(
  a: ActualizarConfiguracionInput,
  b: ActualizarConfiguracionInput,
): boolean {
  return (
    a.nombre === b.nombre &&
    a.nit === b.nit &&
    a.telefono === b.telefono &&
    a.correo === b.correo &&
    a.direccion === b.direccion &&
    a.colorPrimario.toUpperCase() === b.colorPrimario.toUpperCase() &&
    a.diasVigenciaPortal === b.diasVigenciaPortal &&
    a.politicaDatosUrl === b.politicaDatosUrl &&
    a.correoHabeasData === b.correoHabeasData &&
    a.avisoTratamientoDatos === b.avisoTratamientoDatos
  );
}

export function leerArchivoComoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("No pudimos procesar el archivo seleccionado."));
    };
    reader.onerror = () => reject(new Error("No pudimos leer la imagen seleccionada."));
    reader.readAsDataURL(file);
  });
}
