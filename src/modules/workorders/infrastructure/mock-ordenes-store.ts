import crypto from "node:crypto";
import { makeMockServiciosQuery } from "@/modules/catalog";
import { makeMockClientesQuery } from "@/modules/customers";
import { makeMockUsuariosQuery } from "@/modules/identity";
import { NotFoundError, ValidationError } from "@/shared/domain/errors";
import type {
  CrearOrdenDto,
  EstadoOrden,
  FiltrosOrdenes,
  OrdenListaDto,
  OrdenesListResponse,
} from "../contracts";

interface OrdenRecord {
  id: string;
  numero: number;
  clienteId: string;
  sedeId: string;
  servicioId: string;
  tecnicoId: string | null;
  estado: EstadoOrden;
  fechaProgramada: string | null;
  valorCotizado: number | null;
  observaciones: string | null;
  proximaVisita: string | null;
  createdAt: string;
}

const bogotaDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function bogotaDayKey(date: Date): string {
  return bogotaDateFormatter.format(date);
}

function makeBogotaIso(daysOffset: number, hour: number, minute = 0): string {
  const base = new Date();
  const target = new Date(base.getTime() + daysOffset * 86_400_000);
  const day = bogotaDayKey(target);
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return new Date(`${day}T${hh}:${mm}:00-05:00`).toISOString();
}

function buildSeedOrdenes(): OrdenRecord[] {
  return [
    {
      id: "55555555-5555-4555-8555-555555555501",
      numero: 1001,
      clienteId: "33333333-3333-4333-8333-333333333301",
      sedeId: "44444444-4444-4444-8444-444444444401",
      servicioId: "11111111-1111-4111-8111-111111111105",
      tecnicoId: "22222222-2222-4222-8222-222222222201",
      estado: "EN_PROCESO",
      fechaProgramada: makeBogotaIso(0, 9, 0),
      valorCotizado: 220000,
      observaciones: "Revisión de cocina y zona de basuras antes de apertura.",
      proximaVisita: makeBogotaIso(30, 9, 0),
      createdAt: makeBogotaIso(-2, 14, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555502",
      numero: 1002,
      clienteId: "33333333-3333-4333-8333-333333333302",
      sedeId: "44444444-4444-4444-8444-444444444403",
      servicioId: "11111111-1111-4111-8111-111111111101",
      tecnicoId: "22222222-2222-4222-8222-222222222202",
      estado: "PROGRAMADO",
      fechaProgramada: makeBogotaIso(0, 14, 30),
      valorCotizado: 120000,
      observaciones: "Cliente con mascotas; usar gel y aspersión de baja toxicidad.",
      proximaVisita: makeBogotaIso(90, 14, 30),
      createdAt: makeBogotaIso(-1, 16, 20),
    },
    {
      id: "55555555-5555-4555-8555-555555555503",
      numero: 1003,
      clienteId: "33333333-3333-4333-8333-333333333303",
      sedeId: "44444444-4444-4444-8444-444444444404",
      servicioId: "11111111-1111-4111-8111-111111111102",
      tecnicoId: "22222222-2222-4222-8222-222222222203",
      estado: "PROGRAMADO",
      fechaProgramada: makeBogotaIso(1, 10, 0),
      valorCotizado: 160000,
      observaciones: "Control mensual de 12 estaciones cebaderas en perímetro.",
      proximaVisita: makeBogotaIso(31, 10, 0),
      createdAt: makeBogotaIso(-1, 11, 10),
    },
    {
      id: "55555555-5555-4555-8555-555555555504",
      numero: 1004,
      clienteId: "33333333-3333-4333-8333-333333333306",
      sedeId: "44444444-4444-4444-8444-444444444407",
      servicioId: "11111111-1111-4111-8111-111111111104",
      tecnicoId: null,
      estado: "NUEVO",
      fechaProgramada: null,
      valorCotizado: 280000,
      observaciones: "Pendiente confirmar disponibilidad en la mañana.",
      proximaVisita: null,
      createdAt: makeBogotaIso(0, 8, 15),
    },
    {
      id: "55555555-5555-4555-8555-555555555505",
      numero: 1005,
      clienteId: "33333333-3333-4333-8333-333333333305",
      sedeId: "44444444-4444-4444-8444-444444444406",
      servicioId: "11111111-1111-4111-8111-111111111103",
      tecnicoId: "22222222-2222-4222-8222-222222222201",
      estado: "FINALIZADO",
      fechaProgramada: makeBogotaIso(-2, 19, 0),
      valorCotizado: 180000,
      observaciones: "Lavado y desinfección de tanque subterráneo de 2.000 L.",
      proximaVisita: makeBogotaIso(178, 19, 0),
      createdAt: makeBogotaIso(-4, 10, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555506",
      numero: 1006,
      clienteId: "33333333-3333-4333-8333-333333333301",
      sedeId: "44444444-4444-4444-8444-444444444402",
      servicioId: "11111111-1111-4111-8111-111111111105",
      tecnicoId: "22222222-2222-4222-8222-222222222202",
      estado: "REPROGRAMADO",
      fechaProgramada: makeBogotaIso(2, 8, 30),
      valorCotizado: 220000,
      observaciones: "Cliente solicitó mover de jueves a sábado en la mañana.",
      proximaVisita: makeBogotaIso(32, 8, 30),
      createdAt: makeBogotaIso(-3, 15, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555507",
      numero: 1007,
      clienteId: "33333333-3333-4333-8333-333333333304",
      sedeId: "44444444-4444-4444-8444-444444444405",
      servicioId: "11111111-1111-4111-8111-111111111101",
      tecnicoId: null,
      estado: "CANCELADO",
      fechaProgramada: makeBogotaIso(-1, 16, 0),
      valorCotizado: 120000,
      observaciones: "Cancelada por viaje del propietario.",
      proximaVisita: null,
      createdAt: makeBogotaIso(-5, 12, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555508",
      numero: 1008,
      clienteId: "33333333-3333-4333-8333-333333333307",
      sedeId: "44444444-4444-4444-8444-444444444408",
      servicioId: "11111111-1111-4111-8111-111111111101",
      tecnicoId: "22222222-2222-4222-8222-222222222203",
      estado: "PROGRAMADO",
      fechaProgramada: makeBogotaIso(0, 16, 30),
      valorCotizado: 240000,
      observaciones: "Fumigación preventiva en piso 2 y zona de lavandería.",
      proximaVisita: makeBogotaIso(60, 16, 30),
      createdAt: makeBogotaIso(-2, 9, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555509",
      numero: 1009,
      clienteId: "33333333-3333-4333-8333-333333333308",
      sedeId: "44444444-4444-4444-8444-444444444409",
      servicioId: "11111111-1111-4111-8111-111111111101",
      tecnicoId: "22222222-2222-4222-8222-222222222201",
      estado: "PROGRAMADO",
      fechaProgramada: makeBogotaIso(1, 15, 0),
      valorCotizado: 120000,
      observaciones: "Aspersión en cocina y baño principal.",
      proximaVisita: makeBogotaIso(91, 15, 0),
      createdAt: makeBogotaIso(-1, 10, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555510",
      numero: 1010,
      clienteId: "33333333-3333-4333-8333-333333333309",
      sedeId: "44444444-4444-4444-8444-444444444410",
      servicioId: "11111111-1111-4111-8111-111111111105",
      tecnicoId: "22222222-2222-4222-8222-222222222202",
      estado: "PROGRAMADO",
      fechaProgramada: makeBogotaIso(2, 18, 30),
      valorCotizado: 220000,
      observaciones: "Protocolo libre de olor en área veterinaria.",
      proximaVisita: makeBogotaIso(32, 18, 30),
      createdAt: makeBogotaIso(-1, 13, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555511",
      numero: 1011,
      clienteId: "33333333-3333-4333-8333-333333333311",
      sedeId: "44444444-4444-4444-8444-444444444412",
      servicioId: "11111111-1111-4111-8111-111111111102",
      tecnicoId: "22222222-2222-4222-8222-222222222203",
      estado: "PROGRAMADO",
      fechaProgramada: makeBogotaIso(3, 8, 0),
      valorCotizado: 190000,
      observaciones: "Revisión de estaciones en fruver y bodega.",
      proximaVisita: makeBogotaIso(33, 8, 0),
      createdAt: makeBogotaIso(0, 9, 30),
    },
    {
      id: "55555555-5555-4555-8555-555555555512",
      numero: 1012,
      clienteId: "33333333-3333-4333-8333-333333333311",
      sedeId: "44444444-4444-4444-8444-444444444413",
      servicioId: "11111111-1111-4111-8111-111111111103",
      tecnicoId: "22222222-2222-4222-8222-222222222201",
      estado: "PROGRAMADO",
      fechaProgramada: makeBogotaIso(4, 10, 30),
      valorCotizado: 260000,
      observaciones: "Desinfección de tanque aéreo de 5.000 litros.",
      proximaVisita: makeBogotaIso(184, 10, 30),
      createdAt: makeBogotaIso(0, 10, 15),
    },
    {
      id: "55555555-5555-4555-8555-555555555513",
      numero: 1013,
      clienteId: "33333333-3333-4333-8333-333333333313",
      sedeId: "44444444-4444-4444-8444-444444444415",
      servicioId: "11111111-1111-4111-8111-111111111104",
      tecnicoId: "22222222-2222-4222-8222-222222222202",
      estado: "PROGRAMADO",
      fechaProgramada: makeBogotaIso(6, 9, 0),
      valorCotizado: 280000,
      observaciones: "Tratamiento preventivo en estibas de madera.",
      proximaVisita: makeBogotaIso(186, 9, 0),
      createdAt: makeBogotaIso(-1, 17, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555514",
      numero: 1014,
      clienteId: "33333333-3333-4333-8333-333333333312",
      sedeId: "44444444-4444-4444-8444-444444444414",
      servicioId: "11111111-1111-4111-8111-111111111101",
      tecnicoId: "22222222-2222-4222-8222-222222222203",
      estado: "FINALIZADO",
      fechaProgramada: makeBogotaIso(-3, 11, 0),
      valorCotizado: 120000,
      observaciones: "Servicio completado sin novedades.",
      proximaVisita: makeBogotaIso(87, 11, 0),
      createdAt: makeBogotaIso(-6, 14, 0),
    },
    {
      id: "55555555-5555-4555-8555-555555555515",
      numero: 1015,
      clienteId: "33333333-3333-4333-8333-333333333314",
      sedeId: "44444444-4444-4444-8444-444444444416",
      servicioId: "11111111-1111-4111-8111-111111111101",
      tecnicoId: null,
      estado: "REPROGRAMADO",
      fechaProgramada: makeBogotaIso(9, 14, 0),
      valorCotizado: 120000,
      observaciones: "Reprogramada para la próxima semana por mantenimiento en casa.",
      proximaVisita: makeBogotaIso(99, 14, 0),
      createdAt: makeBogotaIso(-2, 16, 0),
    },
  ];
}

const globalStore = globalThis as unknown as {
  __mockOrdenes?: OrdenRecord[];
  __mockOrdenNumero?: number;
};

function getOrdenesStore(): OrdenRecord[] {
  if (!globalStore.__mockOrdenes) {
    globalStore.__mockOrdenes = buildSeedOrdenes();
    globalStore.__mockOrdenNumero = 1016;
  }
  return globalStore.__mockOrdenes;
}

function nextOrdenNumero(): number {
  getOrdenesStore();
  const current = globalStore.__mockOrdenNumero ?? 1016;
  globalStore.__mockOrdenNumero = current + 1;
  return current;
}

function parseFechaColombia(raw: string): string | null {
  const limpio = raw.trim();
  if (!limpio) return null;
  const conZona = /(?:Z|[+-]\d{2}:\d{2})$/i.test(limpio) ? limpio : `${limpio}:00-05:00`;
  const parsed = new Date(conZona);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError("La fecha programada no es válida");
  }
  return parsed.toISOString();
}

async function hidratarOrden(record: OrdenRecord): Promise<OrdenListaDto> {
  const clientesQuery = makeMockClientesQuery();
  const serviciosQuery = makeMockServiciosQuery();
  const usuariosQuery = makeMockUsuariosQuery();

  const [sedeMatch, servicio, tecnicoNombre] = await Promise.all([
    clientesQuery.obtenerSede(record.sedeId),
    serviciosQuery.obtener(record.servicioId),
    record.tecnicoId ? usuariosQuery.obtenerNombre(record.tecnicoId) : Promise.resolve(null),
  ]);

  const clienteNombre = sedeMatch
    ? sedeMatch.cliente.tipo === "PERSONA"
      ? `${sedeMatch.cliente.nombre} ${sedeMatch.cliente.apellido ?? ""}`.trim()
      : sedeMatch.cliente.nombre
    : "Cliente no disponible";

  return {
    id: record.id,
    numero: record.numero,
    estado: record.estado,
    fechaProgramada: record.fechaProgramada,
    valorCotizado: record.valorCotizado,
    observaciones: record.observaciones,
    proximaVisita: record.proximaVisita,
    createdAt: record.createdAt,
    cliente: {
      id: record.clienteId,
      nombre: clienteNombre,
      telefono: sedeMatch?.cliente.telefono ?? "",
    },
    sede: {
      id: record.sedeId,
      nombre: sedeMatch?.sede.nombre ?? null,
      direccion: sedeMatch?.sede.direccion ?? "Sin dirección",
      municipio: sedeMatch?.sede.municipio ?? "",
      linkMaps: sedeMatch?.sede.linkMaps ?? null,
    },
    servicio: {
      id: record.servicioId,
      nombre: servicio?.nombre ?? "Servicio",
      requiereCertificado: servicio?.requiereCertificado ?? true,
    },
    tecnico: record.tecnicoId
      ? { id: record.tecnicoId, nombre: tecnicoNombre ?? "Técnico" }
      : null,
  };
}

export async function listarOrdenes(filtros: FiltrosOrdenes = {}): Promise<OrdenesListResponse> {
  const records = getOrdenesStore();
  const hidratadas = await Promise.all(records.map(hidratarOrden));
  const hoyKey = bogotaDayKey(new Date());

  const resumen = {
    hoy: hidratadas.filter(
      (o) =>
        o.fechaProgramada !== null &&
        bogotaDayKey(new Date(o.fechaProgramada)) === hoyKey &&
        o.estado !== "CANCELADO",
    ).length,
    programadas: hidratadas.filter((o) => o.estado === "PROGRAMADO").length,
    enProceso: hidratadas.filter((o) => o.estado === "EN_PROCESO").length,
    valorCotizadoTotal: hidratadas
      .filter((o) => o.estado !== "CANCELADO")
      .reduce((acc, o) => acc + (o.valorCotizado ?? 0), 0),
  };

  const q = filtros.q?.trim().toLowerCase() ?? "";

  const filtradas = hidratadas.filter((orden) => {
    if (filtros.estado && filtros.estado !== "TODOS" && orden.estado !== filtros.estado) {
      return false;
    }
    if (filtros.tecnicoId) {
      if (filtros.tecnicoId === "SIN_ASIGNAR" && orden.tecnico !== null) return false;
      if (filtros.tecnicoId !== "SIN_ASIGNAR" && orden.tecnico?.id !== filtros.tecnicoId) {
        return false;
      }
    }
    if (filtros.soloHoy) {
      if (!orden.fechaProgramada) return false;
      if (bogotaDayKey(new Date(orden.fechaProgramada)) !== hoyKey) return false;
    }
    if (!q) return true;

    const numeroTexto = `#${orden.numero}`;
    return (
      numeroTexto.includes(q) ||
      String(orden.numero).includes(q) ||
      orden.cliente.nombre.toLowerCase().includes(q) ||
      orden.sede.direccion.toLowerCase().includes(q) ||
      orden.sede.municipio.toLowerCase().includes(q) ||
      orden.servicio.nombre.toLowerCase().includes(q)
    );
  });

  const ordenadas = [...filtradas].sort((a, b) => b.numero - a.numero);

  return {
    items: ordenadas,
    total: ordenadas.length,
    resumen,
  };
}

export async function crearOrdenMock(dto: CrearOrdenDto): Promise<OrdenListaDto> {
  const clientesQuery = makeMockClientesQuery();
  const serviciosQuery = makeMockServiciosQuery();
  const usuariosQuery = makeMockUsuariosQuery();

  const sedeMatch = await clientesQuery.obtenerSede(dto.sedeId);
  if (!sedeMatch || sedeMatch.cliente.id !== dto.clienteId) {
    throw new NotFoundError("El cliente o la sede seleccionada no existe");
  }

  const servicio = await serviciosQuery.obtener(dto.servicioId);
  if (!servicio) {
    throw new NotFoundError("El servicio seleccionado no existe");
  }

  const tecnicoId = dto.tecnicoId.trim() ? dto.tecnicoId.trim() : null;
  if (tecnicoId) {
    const nombreTecnico = await usuariosQuery.obtenerNombre(tecnicoId);
    if (!nombreTecnico) {
      throw new NotFoundError("El técnico seleccionado no existe");
    }
  }

  const fechaProgramada = parseFechaColombia(dto.fechaProgramada);
  const proximaVisita =
    fechaProgramada && servicio.frecuenciaRefuerzoDias
      ? new Date(
          new Date(fechaProgramada).getTime() + servicio.frecuenciaRefuerzoDias * 86_400_000,
        ).toISOString()
      : null;

  const nuevoRecord: OrdenRecord = {
    id: crypto.randomUUID(),
    numero: nextOrdenNumero(),
    clienteId: dto.clienteId,
    sedeId: dto.sedeId,
    servicioId: dto.servicioId,
    tecnicoId,
    estado: fechaProgramada ? "PROGRAMADO" : "NUEVO",
    fechaProgramada,
    valorCotizado: dto.valorCotizado,
    observaciones: dto.observaciones.trim() || null,
    proximaVisita,
    createdAt: new Date().toISOString(),
  };

  getOrdenesStore().unshift(nuevoRecord);
  return hidratarOrden(nuevoRecord);
}
