import { ValidationError } from "@/shared/domain/errors";

export type TipoEvidenciaDominio = "ANTES" | "DESPUES" | "PAGO" | "OTRA";

export interface EvidenciaRecord {
  id: string;
  ordenId: string;
  tipo: TipoEvidenciaDominio;
  ruta: string;
  subidaPorId: string | null;
  createdAt: string;
}

export interface CrearEvidenciaProps {
  id: string;
  ordenId: string;
  tipo: TipoEvidenciaDominio;
  ruta: string;
  subidaPorId: string | null;
  ahora: Date;
}

/** Entidad de evidencia fotográfica asociada a una orden de servicio. */
export class Evidencia {
  private constructor(private readonly props: EvidenciaRecord) {}

  static crear(input: CrearEvidenciaProps): Evidencia {
    const id = input.id.trim();
    const ordenId = input.ordenId.trim();
    const ruta = input.ruta.trim();

    if (!id) {
      throw new ValidationError("El identificador de la evidencia es obligatorio");
    }
    if (!ordenId) {
      throw new ValidationError("La orden asociada a la evidencia es obligatoria");
    }
    if (!ruta) {
      throw new ValidationError("La ruta de la evidencia es obligatoria");
    }

    return new Evidencia({
      id,
      ordenId,
      tipo: input.tipo,
      ruta,
      subidaPorId: input.subidaPorId,
      createdAt: input.ahora.toISOString(),
    });
  }

  static restaurar(record: EvidenciaRecord): Evidencia {
    return new Evidencia({ ...record });
  }

  get id(): string {
    return this.props.id;
  }

  get ordenId(): string {
    return this.props.ordenId;
  }

  get tipo(): TipoEvidenciaDominio {
    return this.props.tipo;
  }

  get ruta(): string {
    return this.props.ruta;
  }

  get subidaPorId(): string | null {
    return this.props.subidaPorId;
  }

  get createdAt(): string {
    return this.props.createdAt;
  }

  toRecord(): EvidenciaRecord {
    return { ...this.props };
  }
}
