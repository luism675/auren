import { z } from "zod";

export interface PortalEmpresaDto {
  nombre: string;
  telefono: string | null;
  correo: string | null;
  logoRuta: string | null;
  colorPrimario: string;
  politicaDatosUrl: string | null;
  correoHabeasData: string | null;
  avisoTratamientoDatos: string | null;
}

export interface PortalSedeDto {
  id: string;
  nombre: string | null;
  direccion: string;
  municipio: string;
}

export interface PortalProximaVisitaDto {
  ordenNumero: number;
  fechaProgramada: string | null;
  servicioNombre: string;
  sedeDireccion: string;
  municipio: string;
  estadoLabel: string;
  esRefuerzoSugerido: boolean;
}

export interface PortalHistorialItemDto {
  ordenId: string;
  ordenNumero: number;
  fechaServicio: string;
  servicioNombre: string;
  sedeDireccion: string;
  municipio: string;
  tecnicoNombre: string | null;
  certificadoCodigo: string | null;
  certificadoEmitidoEn: string | null;
  valorado: boolean;
}

export interface PortalPendienteValoracionDto {
  ordenId: string;
  ordenNumero: number;
  servicioNombre: string;
  fechaServicio: string;
}

export interface PortalServicioDisponibleDto {
  id: string;
  nombre: string;
  precioMinM2: number | null;
  precioMaxM2: number | null;
}

export interface PortalVistaDto {
  cliente: {
    nombreCompleto: string;
    codigoReferido: string;
    aceptaContacto: boolean;
    sedes: PortalSedeDto[];
  };
  empresa: PortalEmpresaDto;
  proximaVisita: PortalProximaVisitaDto | null;
  pendienteValoracion: PortalPendienteValoracionDto | null;
  historial: PortalHistorialItemDto[];
  serviciosDisponibles: PortalServicioDisponibleDto[];
}

export const solicitarServicioPortalSchema = z.object({
  sedeId: z.string().trim().min(1, "Seleccione una dirección"),
  servicioId: z.string().trim().min(1, "Seleccione el servicio que necesita"),
  fechaPreferida: z.string().trim(),
  notas: z.string().trim(),
});

export const valorarServicioPortalSchema = z.object({
  ordenId: z.string().trim().min(1, "No pudimos identificar el servicio"),
  conforme: z.boolean(),
  puntaje: z
    .number()
    .int("Seleccione una calificación válida")
    .min(1, "Seleccione una calificación de 1 a 5")
    .max(5, "La calificación máxima es 5"),
  comentario: z.string().trim(),
});

export const recomendarPersonaPortalSchema = z.object({
  nombre: z.string().trim().min(2, "Ingrese el nombre de la persona"),
  telefono: z
    .string()
    .trim()
    .refine(
      (val) => val.replace(/\D/g, "").length >= 7,
      "Ingrese un número de teléfono válido (mínimo 7 dígitos)",
    ),
});

export type SolicitarServicioPortalInput = z.input<typeof solicitarServicioPortalSchema>;
export type SolicitarServicioPortalDto = z.output<typeof solicitarServicioPortalSchema>;
export type ValorarServicioPortalInput = z.input<typeof valorarServicioPortalSchema>;
export type ValorarServicioPortalDto = z.output<typeof valorarServicioPortalSchema>;
export type RecomendarPersonaPortalInput = z.input<typeof recomendarPersonaPortalSchema>;
export type RecomendarPersonaPortalDto = z.output<typeof recomendarPersonaPortalSchema>;
