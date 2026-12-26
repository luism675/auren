import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { parseFechaColombia } from "@/shared/domain/bogota-date";
import { NotFoundError, ValidationError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";
import type { OrdenRepository } from "../domain/work-order-repository";
import type { HidratacionOrdenDeps } from "./hydrate-order";

export interface CrearOrdenDesdePortalInput {
  clienteId: string;
  sedeId: string;
  servicioId: string;
  fechaPreferida: string | null;
  notas: string;
  /** Orden cuyo refuerzo recomendado acepta el cliente. */
  ordenOrigenId?: string | null;
}

export interface CrearOrdenDesdePortalResult {
  ordenId: string;
  ordenNumero: number;
  fechaProgramada: string | null;
  servicioNombre: string;
  sedeDireccion: string;
  municipio: string;
}

/** Puerto de comando para crear órdenes solicitadas desde el portal del cliente. */
export interface CrearOrdenDesdePortal {
  ejecutar(input: CrearOrdenDesdePortalInput): Promise<CrearOrdenDesdePortalResult>;
}

export class CrearOrdenDesdePortalUseCase implements CrearOrdenDesdePortal {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: Pick<HidratacionOrdenDeps, "clientes" | "servicios">,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(input: CrearOrdenDesdePortalInput): Promise<CrearOrdenDesdePortalResult> {
    const sedeMatch = await this.deps.clientes.obtenerSede(input.sedeId);
    if (!sedeMatch || sedeMatch.cliente.id !== input.clienteId) {
      throw new NotFoundError("La dirección seleccionada no es válida");
    }

    const servicio = await this.deps.servicios.obtener(input.servicioId);
    if (!servicio || !servicio.activo) {
      throw new NotFoundError("El servicio seleccionado no está disponible");
    }

    const brutoFecha = input.fechaPreferida?.trim() ?? "";
    const fechaPreferida = brutoFecha ? parseFechaColombia(brutoFecha) : null;
    if (brutoFecha && !fechaPreferida) {
      throw new ValidationError("La fecha preferida no es válida");
    }

    const orden = OrdenServicio.crearDesdePortal({
      id: this.ids.nuevo(),
      numero: await this.repo.siguienteNumero(),
      clienteId: input.clienteId,
      sedeId: input.sedeId,
      servicioId: input.servicioId,
      fechaPreferida,
      valorCotizado: null,
      notas: input.notas,
      ordenOrigenId: input.ordenOrigenId ?? null,
      ahora: this.clock.ahora(),
    });

    await this.repo.guardar(orden);
    const record = orden.toRecord();

    return {
      ordenId: record.id,
      ordenNumero: record.numero,
      fechaProgramada: record.fechaProgramada,
      servicioNombre: servicio.nombre,
      sedeDireccion: sedeMatch.sede.direccion,
      municipio: sedeMatch.sede.municipio,
    };
  }
}
