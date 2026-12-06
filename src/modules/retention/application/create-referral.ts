import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ValidationError } from "@/shared/domain/errors";
import type { ReferidoDto } from "../contracts";
import { Referido } from "../domain/referral";
import type { ReferidoRepository } from "../domain/referral-repository";

export interface RegistrarReferidoInput {
  referidorId: string;
  nombre: string;
  telefono: string;
}

/** Caso de uso para registrar un nuevo referido enviado por un cliente. */
export class RegistrarReferido {
  constructor(
    private readonly repo: ReferidoRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async ejecutar(input: RegistrarReferidoInput): Promise<ReferidoDto> {
    const referidorId = input.referidorId.trim();
    if (!referidorId) {
      throw new ValidationError("Referidor requerido");
    }

    const nombre = input.nombre.trim();
    if (nombre.length < 2) {
      throw new ValidationError("El nombre del referido debe tener al menos 2 caracteres");
    }

    const digitos = input.telefono.replace(/\D/g, "");
    if (digitos.length < 7) {
      throw new ValidationError("El teléfono debe tener al menos 7 dígitos");
    }

    const referido = Referido.restaurar({
      id: this.ids.nuevo(),
      referidorId,
      referidorNombre: "",
      referidorTelefono: "",
      referidorCodigo: "",
      nombre,
      telefono: digitos,
      estado: "PENDIENTE",
      recompensaEntregada: false,
      notas: null,
      createdAt: this.clock.ahora().toISOString(),
    });

    await this.repo.guardar(referido);
    return (await this.repo.buscarPorId(referido.id))?.toDto() ?? referido.toDto();
  }
}
