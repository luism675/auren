import { makeMockServiciosQuery } from "@/modules/catalog";
import { makeMockConfiguracionQuery } from "@/modules/settings";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "@/shared/domain/errors";
import type {
  PortalHistorialItemDto,
  PortalPendienteValoracionDto,
  PortalProximaVisitaDto,
  PortalSedeDto,
  PortalVistaDto,
  RecomendarPersonaPortalDto,
  SolicitarServicioPortalDto,
  ValorarServicioPortalDto,
} from "../contracts";

interface PortalTokenRecord {
  nombreCompleto: string;
  codigoReferido: string;
  aceptaContacto: boolean;
  sedes: PortalSedeDto[];
  proximaVisita: PortalProximaVisitaDto | null;
  pendienteValoracion: PortalPendienteValoracionDto | null;
  historial: PortalHistorialItemDto[];
}

const bogotaDayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function bogotaOffsetIso(daysOffset: number, hour = 10): string {
  const target = new Date(Date.now() + daysOffset * 86_400_000);
  const day = bogotaDayFormatter.format(target);
  const hh = String(hour).padStart(2, "0");
  return new Date(`${day}T${hh}:00:00-05:00`).toISOString();
}

function buildSeedPortalMap(): Record<string, PortalTokenRecord> {
  return {
    "demo-cliente": {
      nombreCompleto: "Camila Salazar Vélez",
      codigoReferido: "CAMILA02",
      aceptaContacto: true,
      sedes: [
        {
          id: "44444444-4444-4444-8444-444444444403",
          nombre: "Casa principal",
          direccion: "Calle 38 Sur # 27-90 Casa 4",
          municipio: "Envigado",
        },
      ],
      proximaVisita: {
        ordenNumero: 1002,
        fechaProgramada: bogotaOffsetIso(0, 14),
        servicioNombre: "Fumigación general residencial",
        sedeDireccion: "Calle 38 Sur # 27-90 Casa 4",
        municipio: "Envigado",
        estadoLabel: "Programada",
        esRefuerzoSugerido: false,
      },
      pendienteValoracion: {
        ordenId: "55555555-5555-4555-8555-555555555581",
        ordenNumero: 975,
        servicioNombre: "Fumigación general residencial",
        fechaServicio: bogotaOffsetIso(-14, 10),
      },
      historial: [
        {
          ordenId: "55555555-5555-4555-8555-555555555581",
          ordenNumero: 975,
          fechaServicio: bogotaOffsetIso(-14, 10),
          servicioNombre: "Fumigación general residencial",
          sedeDireccion: "Calle 38 Sur # 27-90 Casa 4",
          municipio: "Envigado",
          tecnicoNombre: "Julián Herrera",
          certificadoCodigo: "CERT-975K",
          certificadoEmitidoEn: bogotaOffsetIso(-14, 12),
          valorado: false,
        },
        {
          ordenId: "55555555-5555-4555-8555-555555555582",
          ordenNumero: 912,
          fechaServicio: bogotaOffsetIso(-104, 9),
          servicioNombre: "Desinfección de tanques de agua",
          sedeDireccion: "Calle 38 Sur # 27-90 Casa 4",
          municipio: "Envigado",
          tecnicoNombre: "Carlos Ramírez",
          certificadoCodigo: "CERT-912M",
          certificadoEmitidoEn: bogotaOffsetIso(-104, 11),
          valorado: true,
        },
      ],
    },
    "demo-empresa": {
      nombreCompleto: "Restaurante La Fogata",
      codigoReferido: "FOGATA01",
      aceptaContacto: true,
      sedes: [
        {
          id: "44444444-4444-4444-8444-444444444401",
          nombre: "Sede Laureles",
          direccion: "Circular 74 # 39B-18",
          municipio: "Medellín",
        },
        {
          id: "44444444-4444-4444-8444-444444444402",
          nombre: "Sede Poblado",
          direccion: "Carrera 43A # 11-45",
          municipio: "Medellín",
        },
      ],
      proximaVisita: {
        ordenNumero: 1006,
        fechaProgramada: bogotaOffsetIso(2, 8),
        servicioNombre: "Fumigación comercial restaurantes",
        sedeDireccion: "Carrera 43A # 11-45",
        municipio: "Medellín",
        estadoLabel: "Reprogramada",
        esRefuerzoSugerido: true,
      },
      pendienteValoracion: null,
      historial: [
        {
          ordenId: "55555555-5555-4555-8555-555555555583",
          ordenNumero: 988,
          fechaServicio: bogotaOffsetIso(-30, 8),
          servicioNombre: "Fumigación comercial restaurantes",
          sedeDireccion: "Circular 74 # 39B-18",
          municipio: "Medellín",
          tecnicoNombre: "Carlos Ramírez",
          certificadoCodigo: "CERT-988A",
          certificadoEmitidoEn: bogotaOffsetIso(-30, 10),
          valorado: true,
        },
        {
          ordenId: "55555555-5555-4555-8555-555555555584",
          ordenNumero: 952,
          fechaServicio: bogotaOffsetIso(-60, 8),
          servicioNombre: "Control de roedores",
          sedeDireccion: "Carrera 43A # 11-45",
          municipio: "Medellín",
          tecnicoNombre: "Andrés Gómez",
          certificadoCodigo: "CERT-952P",
          certificadoEmitidoEn: bogotaOffsetIso(-60, 10),
          valorado: true,
        },
      ],
    },
  };
}

const globalStore = globalThis as unknown as {
  __mockPortal?: Record<string, PortalTokenRecord>;
  __mockPortalSolicitudNum?: number;
};

function getPortalRecord(token: string): PortalTokenRecord {
  if (!globalStore.__mockPortal) {
    globalStore.__mockPortal = buildSeedPortalMap();
    globalStore.__mockPortalSolicitudNum = 1020;
  }
  const record = globalStore.__mockPortal[token.trim()];
  if (!record) {
    throw new UnauthorizedError(
      "Este enlace ya no está disponible. Solicite uno nuevo a la empresa para consultar su historial.",
    );
  }
  return record;
}

export async function obtenerVistaPortalMock(token: string): Promise<PortalVistaDto> {
  const record = getPortalRecord(token);
  const [config, servicios] = await Promise.all([
    makeMockConfiguracionQuery().obtener(),
    makeMockServiciosQuery().listarActivos(),
  ]);

  return {
    cliente: {
      nombreCompleto: record.nombreCompleto,
      codigoReferido: record.codigoReferido,
      aceptaContacto: record.aceptaContacto,
      sedes: record.sedes,
    },
    empresa: {
      nombre: config.nombre,
      telefono: config.telefono,
      correo: config.correo,
      logoRuta: config.logoRuta,
      colorPrimario: config.colorPrimario,
      politicaDatosUrl: config.politicaDatosUrl,
      correoHabeasData: config.correoHabeasData,
      avisoTratamientoDatos: config.avisoTratamientoDatos,
    },
    proximaVisita: record.proximaVisita,
    pendienteValoracion: record.pendienteValoracion,
    historial: record.historial,
    serviciosDisponibles: servicios.map((s) => ({
      id: s.id,
      nombre: s.nombre,
      precioBase: s.precioBase,
    })),
  };
}

export async function crearSolicitudPortalMock(
  token: string,
  dto: SolicitarServicioPortalDto,
): Promise<{ ordenNumero: number; mensaje: string }> {
  const record = getPortalRecord(token);
  const sede = record.sedes.find((s) => s.id === dto.sedeId);
  if (!sede) {
    throw new NotFoundError("No encontramos la dirección seleccionada");
  }
  const servicio = await makeMockServiciosQuery().obtener(dto.servicioId);
  if (!servicio) {
    throw new NotFoundError("No encontramos el servicio seleccionado");
  }

  const numero = globalStore.__mockPortalSolicitudNum ?? 1020;
  globalStore.__mockPortalSolicitudNum = numero + 1;

  const fechaIso = dto.fechaPreferida.trim()
    ? new Date(`${dto.fechaPreferida.trim()}T09:00:00-05:00`).toISOString()
    : null;

  record.proximaVisita = {
    ordenNumero: numero,
    fechaProgramada: fechaIso,
    servicioNombre: servicio.nombre,
    sedeDireccion: sede.direccion,
    municipio: sede.municipio,
    estadoLabel: "Solicitud recibida",
    esRefuerzoSugerido: false,
  };

  return {
    ordenNumero: numero,
    mensaje: "Su solicitud fue registrada. Nuestro equipo confirmará la visita muy pronto.",
  };
}

export function registrarValoracionPortalMock(
  token: string,
  dto: ValorarServicioPortalDto,
): { ok: true; mensaje: string } {
  const record = getPortalRecord(token);
  const item = record.historial.find((h) => h.ordenId === dto.ordenId);
  if (!item) {
    throw new NotFoundError("No encontramos el servicio indicado para valorar");
  }

  item.valorado = true;
  if (record.pendienteValoracion?.ordenId === dto.ordenId) {
    record.pendienteValoracion = null;
  }

  return {
    ok: true,
    mensaje: "Gracias por su calificación. Su opinión nos ayuda a mejorar.",
  };
}

export function registrarReferidoPortalMock(
  token: string,
  dto: RecomendarPersonaPortalDto,
): { ok: true; mensaje: string } {
  const record = getPortalRecord(token);
  if (!record.aceptaContacto) {
    throw new ForbiddenError(
      "Para usar el programa de referidos se requiere autorización de tratamiento de datos.",
    );
  }

  return {
    ok: true,
    mensaje: `Recibimos la recomendación de ${dto.nombre.trim()}. Muchas gracias por confiar en nosotros.`,
  };
}
