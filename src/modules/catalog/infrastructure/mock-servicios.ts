import crypto from "node:crypto";
import { ConflictError, NotFoundError } from "@/shared/domain/errors";
import type {
  ActualizarServicioDto,
  FiltrosServicios,
  ServicioDto,
  ServicioFormDto,
} from "../contracts";

const SEED_SERVICIOS: ServicioDto[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    nombre: "Fumigación general residencial",
    descripcion: "Control preventivo y correctivo de rastreros y voladores en hogares.",
    precioBase: 120000,
    frecuenciaRefuerzoDias: 90,
    requiereCertificado: true,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    nombre: "Control de roedores",
    descripcion: "Instalación de estaciones cebaderas seguras y monitoreo de puntos críticos.",
    precioBase: 160000,
    frecuenciaRefuerzoDias: 30,
    requiereCertificado: true,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    nombre: "Desinfección de tanques de agua",
    descripcion: "Lavado, desinfección y certificación sanitaria para tanques elevados o subterráneos.",
    precioBase: 180000,
    frecuenciaRefuerzoDias: 180,
    requiereCertificado: true,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    nombre: "Control de termitas y comején",
    descripcion: "Tratamiento focalizado en madera, marcos y estructuras con barrera residual.",
    precioBase: 280000,
    frecuenciaRefuerzoDias: 180,
    requiereCertificado: true,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    nombre: "Fumigación comercial restaurantes",
    descripcion: "Protocolo de manejo integrado de plagas apto para inspección INVIMA / Secretaría.",
    precioBase: 220000,
    frecuenciaRefuerzoDias: 30,
    requiereCertificado: true,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    nombre: "Desratización industrial y bodegas",
    descripcion: "Cobertura perimetral de alto tráfico con mapa de estaciones y reporte de capturas.",
    precioBase: 340000,
    frecuenciaRefuerzoDias: 30,
    requiereCertificado: true,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    nombre: "Control de zancudos y mosquitos",
    descripcion: "Nebulización espacial y control larvario en jardines, fincas y zonas húmedas.",
    precioBase: 195000,
    frecuenciaRefuerzoDias: 45,
    requiereCertificado: false,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111108",
    nombre: "Erradicación de chinches y pulgas",
    descripcion: "Tratamiento térmico y residual en colchones, tapicería y habitaciones.",
    precioBase: 250000,
    frecuenciaRefuerzoDias: 15,
    requiereCertificado: false,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111109",
    nombre: "Control de gorgojo en granos y café",
    descripcion: "Tratamiento especializado para bodegas de alimentos secos y tostadoras.",
    precioBase: 310000,
    frecuenciaRefuerzoDias: 60,
    requiereCertificado: true,
    activo: true,
  },
  {
    id: "11111111-1111-4111-8111-111111111110",
    nombre: "Inspección diagnóstica preliminar",
    descripcion: "Visita de evaluación técnica para definir plan de choque en predios grandes.",
    precioBase: null,
    frecuenciaRefuerzoDias: null,
    requiereCertificado: false,
    activo: false,
  },
];

const globalStore = globalThis as unknown as {
  __mockServicios?: ServicioDto[];
};

function getServiciosStore(): ServicioDto[] {
  if (!globalStore.__mockServicios) {
    globalStore.__mockServicios = SEED_SERVICIOS.map((s) => ({ ...s }));
  }
  return globalStore.__mockServicios;
}

export function listarServiciosMock(filtros: FiltrosServicios = {}): ServicioDto[] {
  const todos = getServiciosStore();
  const q = filtros.q?.trim().toLowerCase() ?? "";

  return todos.filter((s) => {
    if (filtros.estado === "ACTIVOS" && !s.activo) return false;
    if (filtros.estado === "INACTIVOS" && s.activo) return false;
    if (filtros.soloCertificado && !s.requiereCertificado) return false;
    if (!q) return true;

    return (
      s.nombre.toLowerCase().includes(q) ||
      (s.descripcion ?? "").toLowerCase().includes(q)
    );
  });
}

export function buscarServicioPorIdMock(id: string): ServicioDto | null {
  return getServiciosStore().find((s) => s.id === id) ?? null;
}

export function crearServicioMock(dto: ServicioFormDto): ServicioDto {
  const store = getServiciosStore();
  const nombreLimpio = dto.nombre.trim();
  if (store.some((s) => s.nombre.toLowerCase() === nombreLimpio.toLowerCase())) {
    throw new ConflictError(`Ya existe un servicio llamado "${nombreLimpio}"`);
  }

  const nuevo: ServicioDto = {
    id: crypto.randomUUID(),
    nombre: nombreLimpio,
    descripcion: dto.descripcion.trim() || null,
    precioBase: dto.precioBase,
    frecuenciaRefuerzoDias: dto.frecuenciaRefuerzoDias,
    requiereCertificado: dto.requiereCertificado,
    activo: true,
  };

  store.unshift(nuevo);
  return nuevo;
}

export function actualizarServicioMock(
  id: string,
  dto: ActualizarServicioDto,
): ServicioDto {
  const store = getServiciosStore();
  const idx = store.findIndex((s) => s.id === id);
  const actual = idx >= 0 ? store[idx] : undefined;
  if (!actual) {
    throw new NotFoundError("No encontramos el servicio indicado");
  }

  const nextNombre = dto.nombre !== undefined ? dto.nombre.trim() : actual.nombre;
  if (
    nextNombre.toLowerCase() !== actual.nombre.toLowerCase() &&
    store.some((s) => s.id !== id && s.nombre.toLowerCase() === nextNombre.toLowerCase())
  ) {
    throw new ConflictError(`Ya existe otro servicio llamado "${nextNombre}"`);
  }

  const actualizado: ServicioDto = {
    ...actual,
    nombre: nextNombre,
    descripcion:
      dto.descripcion !== undefined ? dto.descripcion.trim() || null : actual.descripcion,
    precioBase: dto.precioBase !== undefined ? dto.precioBase : actual.precioBase,
    frecuenciaRefuerzoDias:
      dto.frecuenciaRefuerzoDias !== undefined
        ? dto.frecuenciaRefuerzoDias
        : actual.frecuenciaRefuerzoDias,
    requiereCertificado: dto.requiereCertificado ?? actual.requiereCertificado,
    activo: dto.activo ?? actual.activo,
  };

  store[idx] = actualizado;
  return actualizado;
}
