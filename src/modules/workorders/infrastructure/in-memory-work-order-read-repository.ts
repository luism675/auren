import { normalizarBusqueda } from "@/shared/domain/search-text";
import type { OrdenRecord } from "../domain/work-order";
import type {
  AgregadosOrdenes,
  CriteriosOrdenes,
  OrdenConRelaciones,
  OrdenLecturaRepository,
  RangoFechas,
  ResumenOrdenes,
} from "../domain/work-order-read-repository";
import type { InMemoryOrdenRepository } from "./in-memory-work-order-repository";

type Relaciones = Omit<OrdenConRelaciones, "orden">;

const RELACIONES_DEMO: Relaciones = {
  cliente: { nombre: "Cliente Demo", telefono: "3000000000" },
  sede: { nombre: null, direccion: "Calle 1", municipio: "Bogotá", linkMaps: null },
  servicioNombre: "Servicio Demo",
  tecnicoNombre: "Técnico Demo",
};

function enRango(orden: OrdenRecord, { desde, hasta }: RangoFechas): boolean {
  if (!orden.fechaProgramada) return false;
  const fecha = new Date(orden.fechaProgramada).getTime();
  return fecha >= desde.getTime() && fecha < hasta.getTime();
}

function cumple({ orden, ...datos }: OrdenConRelaciones, c: CriteriosOrdenes): boolean {
  if (c.visiblePara !== undefined && orden.tecnicoId !== c.visiblePara) return false;
  if (c.tecnicoId !== undefined && orden.tecnicoId !== c.tecnicoId) return false;
  if (c.estado && orden.estado !== c.estado) return false;
  if (c.solicitadasPorCliente && !orden.solicitadaPorCliente) return false;
  if (c.sinProgramar && orden.fechaProgramada) return false;
  if (!(c.rangos ?? []).every((rango) => enRango(orden, rango))) return false;
  if (!c.texto) return true;

  const { cliente, sede, servicioNombre } = datos;
  const texto = normalizarBusqueda(c.texto);
  return [`#${orden.numero}`, cliente.nombre, sede.direccion, sede.municipio, servicioNombre].some(
    (campo) => normalizarBusqueda(campo).includes(texto),
  );
}

/** Solo para tests. */
export class InMemoryOrdenLecturaRepository implements OrdenLecturaRepository {
  constructor(
    private readonly repo: InMemoryOrdenRepository,
    private readonly relaciones: Record<string, Partial<Relaciones>> = {},
    private readonly agregados?: AgregadosOrdenes,
  ) {}

  async listarPagina(criterios: CriteriosOrdenes, { skip, take }: { skip: number; take: number }) {
    const todas = await this.listarCompleto(criterios);
    return { ordenes: todas.slice(skip, skip + take), total: todas.length };
  }

  async listarCompleto(criterios: CriteriosOrdenes): Promise<OrdenConRelaciones[]> {
    return (await this.repo.listarTodas())
      .map((orden) => orden.toRecord())
      .map((orden) => ({ ...RELACIONES_DEMO, ...this.relaciones[orden.id], orden }))
      .filter((fila) => cumple(fila, criterios))
      .sort((a, b) => b.orden.numero - a.orden.numero);
  }

  async contar(criterios: CriteriosOrdenes): Promise<number> {
    return (await this.listarCompleto(criterios)).length;
  }

  async resumir(visiblePara: string | undefined, hoy: RangoFechas): Promise<ResumenOrdenes> {
    const ordenes = (await this.listarCompleto({ visiblePara })).map((fila) => fila.orden);
    const contarEstado = (estado: string) => ordenes.filter((o) => o.estado === estado).length;
    const activas = ordenes.filter((o) => o.estado !== "CANCELADA");
    return {
      hoy: activas.filter((o) => enRango(o, hoy)).length,
      porConfirmar: contarEstado("POR_CONFIRMAR"),
      solicitudesClientes: ordenes.filter(
        (o) => o.estado === "POR_CONFIRMAR" && o.solicitadaPorCliente,
      ).length,
      confirmadas: contarEstado("CONFIRMADA"),
      enEjecucion: contarEstado("EN_EJECUCION"),
      valorCotizadoTotal: activas.reduce(
        (suma, o) => suma + Math.max(0, (o.valorCotizado ?? 0) - o.descuentoValor),
        0,
      ),
    };
  }

  async agregar(): Promise<AgregadosOrdenes> {
    return (
      this.agregados ?? {
        porEstado: [],
        clientesAtendidos: 0,
        ticket: { suma: 0, cantidad: 0 },
        porServicio: [],
        activasSinTecnico: 0,
      }
    );
  }
}
