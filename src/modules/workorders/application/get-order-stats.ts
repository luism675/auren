import { ESTADOS_ORDEN, type EstadisticasOrdenes } from "../contracts";
import type { OrdenLecturaRepository, RangoFechas } from "../domain/work-order-read-repository";
import { proyectarOrden } from "./hydrate-order";

/** Reúne la agenda de un rango y los agregados históricos para otros slices. */
export class GenerarEstadisticasOrdenes {
  constructor(private readonly lectura: OrdenLecturaRepository) {}

  async ejecutar(rango: RangoFechas): Promise<EstadisticasOrdenes> {
    const [ordenes, agregados] = await Promise.all([
      this.lectura.listarCompleto({ rangos: [rango] }),
      this.lectura.agregar(),
    ]);

    const porEstado = new Map(agregados.porEstado.map((fila) => [fila.estado, fila]));
    const fecha = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);

    return {
      ...agregados,
      agenda: ordenes
        .map(proyectarOrden)
        .sort((a, b) => fecha(a.fechaProgramada) - fecha(b.fechaProgramada)),
      porEstado: ESTADOS_ORDEN.map(
        (estado) => porEstado.get(estado) ?? { estado, cantidad: 0, valor: 0 },
      ),
    };
  }
}
