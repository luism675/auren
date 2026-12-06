import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ConflictError, ValidationError } from "@/shared/domain/errors";
import type { ValoracionDto } from "../contracts";
import { Valoracion } from "../domain/rating";
import type { ValoracionRepository } from "../domain/rating-repository";

export interface RegistrarValoracionInput {
  ordenId: string;
  conforme: boolean;
  puntaje: number | null;
  comentario: string;
}

/** Caso de uso para registrar la valoración posservicio de una orden. */
export class RegistrarValoracion {
  constructor(
    private readonly repo: ValoracionRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(input: RegistrarValoracionInput): Promise<ValoracionDto> {
    const ordenId = input.ordenId.trim();
    if (!ordenId) {
      throw new ValidationError("Orden requerida");
    }

    if (
      input.puntaje !== null &&
      (!Number.isInteger(input.puntaje) || input.puntaje < 1 || input.puntaje > 5)
    ) {
      throw new ValidationError("El puntaje debe estar entre 1 y 5");
    }

    const existente = await this.repo.buscarPorOrdenId(ordenId);
    if (existente) {
      throw new ConflictError("Este servicio ya fue valorado");
    }

    const valoracion = Valoracion.restaurar({
      id: this.ids.nuevo(),
      ordenId,
      ordenNumero: 0,
      clienteNombre: "",
      clienteTelefono: "",
      servicioNombre: "",
      tecnicoNombre: null,
      conforme: input.conforme,
      puntaje: input.puntaje,
      comentario: input.comentario.trim() || null,
      atendidaEn: null,
      createdAt: this.clock.ahora().toISOString(),
    });

    await this.repo.guardar(valoracion);
    return (await this.repo.buscarPorId(valoracion.id))?.toDto() ?? valoracion.toDto();
  }
}
