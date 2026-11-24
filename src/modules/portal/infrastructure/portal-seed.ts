import type { PortalSnapshot } from "../domain/portal";

export const INITIAL_SOLICITUD_NUMERO = 1020;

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

export function buildSeedPortals(): PortalSnapshot[] {
  return [
    {
      token: "demo-cliente",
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
    {
      token: "demo-empresa",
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
  ];
}
