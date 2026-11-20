import { NotFoundError } from "@/shared/domain/errors";
import type {
  ActualizarReferidoDto,
  ClientePorVencerDto,
  FiltrosPorVencer,
  FiltrosReferidos,
  FiltrosValoraciones,
  PorVencerResponse,
  ReferidoDto,
  ReferidosResponse,
  RetencionResumenDto,
  ValoracionDto,
  ValoracionesResponse,
} from "../contracts";
import {
  buildSeedPorVencer,
  buildSeedReferidos,
  buildSeedValoraciones,
} from "./mock-retencion-seed";

interface RetencionStore {
  porVencer: ClientePorVencerDto[];
  valoraciones: ValoracionDto[];
  referidos: ReferidoDto[];
}

const globalStore = globalThis as unknown as {
  __mockRetencion?: RetencionStore;
};

function getRetencionStore(): RetencionStore {
  if (!globalStore.__mockRetencion) {
    globalStore.__mockRetencion = {
      porVencer: buildSeedPorVencer(),
      valoraciones: buildSeedValoraciones(),
      referidos: buildSeedReferidos(),
    };
  }
  return globalStore.__mockRetencion;
}

function calcularResumen(store: RetencionStore): RetencionResumenDto {
  const conPuntaje = store.valoraciones.filter((v) => v.puntaje !== null);
  const sumaPuntajes = conPuntaje.reduce((acc, v) => acc + (v.puntaje ?? 0), 0);

  return {
    porVencerTotal: store.porVencer.length,
    vencidosCount: store.porVencer.filter((c) => c.diasRestantes < 0).length,
    inconformesSinAtender: store.valoraciones.filter(
      (v) => v.atendidaEn === null && (!v.conforme || (v.puntaje !== null && v.puntaje <= 3)),
    ).length,
    puntajePromedio:
      conPuntaje.length > 0 ? Math.round((sumaPuntajes / conPuntaje.length) * 10) / 10 : null,
    referidosActivos: store.referidos.filter(
      (r) => r.estado === "PENDIENTE" || r.estado === "CONTACTADO",
    ).length,
    referidosConvertidos: store.referidos.filter((r) => r.estado === "CONVERTIDO").length,
  };
}

export function listarPorVencerMock(filtros: FiltrosPorVencer = {}): PorVencerResponse {
  const store = getRetencionStore();
  const q = filtros.q?.trim().toLowerCase() ?? "";

  const items = store.porVencer
    .filter((item) => {
      if (filtros.ventana === "VENCIDOS" && item.diasRestantes >= 0) return false;
      if (filtros.ventana === "7_DIAS" && (item.diasRestantes < 0 || item.diasRestantes > 7)) {
        return false;
      }
      if (filtros.ventana === "30_DIAS" && (item.diasRestantes < 0 || item.diasRestantes > 30)) {
        return false;
      }
      if (!q) return true;
      return (
        item.clienteNombre.toLowerCase().includes(q) ||
        item.clienteTelefono.includes(q.replace(/\D/g, "") || q) ||
        item.municipio.toLowerCase().includes(q) ||
        item.servicioNombre.toLowerCase().includes(q) ||
        `#${item.ordenNumero}`.includes(q)
      );
    })
    .sort((a, b) => a.diasRestantes - b.diasRestantes);

  return { items, total: items.length, resumen: calcularResumen(store) };
}

export function listarValoracionesMock(filtros: FiltrosValoraciones = {}): ValoracionesResponse {
  const store = getRetencionStore();
  const q = filtros.q?.trim().toLowerCase() ?? "";

  const items = store.valoraciones
    .filter((v) => {
      if (filtros.filtro === "SIN_ATENDER" && v.atendidaEn !== null) return false;
      if (filtros.filtro === "ATENDIDAS" && v.atendidaEn === null) return false;
      if (
        filtros.filtro === "INCONFORMES" &&
        v.conforme &&
        (v.puntaje === null || v.puntaje > 3)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        v.clienteNombre.toLowerCase().includes(q) ||
        v.servicioNombre.toLowerCase().includes(q) ||
        (v.tecnicoNombre ?? "").toLowerCase().includes(q) ||
        (v.comentario ?? "").toLowerCase().includes(q) ||
        `#${v.ordenNumero}`.includes(q)
      );
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return { items, total: items.length, resumen: calcularResumen(store) };
}

export function marcarValoracionAtendidaMock(id: string): ValoracionDto {
  const store = getRetencionStore();
  const idx = store.valoraciones.findIndex((v) => v.id === id);
  const actual = idx >= 0 ? store.valoraciones[idx] : undefined;
  if (!actual) {
    throw new NotFoundError("No encontramos la valoración indicada");
  }

  const actualizada: ValoracionDto = {
    ...actual,
    atendidaEn: actual.atendidaEn ?? new Date().toISOString(),
  };
  store.valoraciones[idx] = actualizada;
  return actualizada;
}

export function listarReferidosMock(filtros: FiltrosReferidos = {}): ReferidosResponse {
  const store = getRetencionStore();
  const q = filtros.q?.trim().toLowerCase() ?? "";

  const items = store.referidos
    .filter((r) => {
      if (filtros.estado && filtros.estado !== "TODOS" && r.estado !== filtros.estado) {
        return false;
      }
      if (!q) return true;
      return (
        r.nombre.toLowerCase().includes(q) ||
        r.referidorNombre.toLowerCase().includes(q) ||
        r.referidorCodigo.toLowerCase().includes(q) ||
        r.telefono.includes(q.replace(/\D/g, "") || q)
      );
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return { items, total: items.length, resumen: calcularResumen(store) };
}

export function actualizarReferidoMock(id: string, dto: ActualizarReferidoDto): ReferidoDto {
  const store = getRetencionStore();
  const idx = store.referidos.findIndex((r) => r.id === id);
  const actual = idx >= 0 ? store.referidos[idx] : undefined;
  if (!actual) {
    throw new NotFoundError("No encontramos el referido indicado");
  }

  const actualizado: ReferidoDto = {
    ...actual,
    estado: dto.estado,
    recompensaEntregada: dto.recompensaEntregada,
    notas: dto.notas.trim() || null,
  };
  store.referidos[idx] = actualizado;
  return actualizado;
}
