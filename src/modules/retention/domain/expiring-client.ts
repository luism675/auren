import { rangoDiaBogota, sumarDias } from "@/shared/domain/bogota-date";

/** Días hacia adelante en los que un refuerzo se considera próximo a vencer. */
const DIAS_POR_VENCER = 30;

export interface LimitesPorVencer {
  /** Última fecha de refuerzo que entra en la lista (incluida). */
  tope: Date;
  /** Inicio de hoy en Bogotá: antes de esta fecha el refuerzo está vencido. */
  hoy: Date;
  /** Fin (excluido) de la ventana de 7 días. */
  finSieteDias: Date;
  /** Fin (excluido) de la ventana de 30 días. */
  finTreintaDias: Date;
}

/** Fechas que delimitan las ventanas de "por vencer", en días calendario de Bogotá. */
export function limitesPorVencer(ahora: Date): LimitesPorVencer {
  const hoy = rangoDiaBogota(ahora).desde;
  return {
    tope: sumarDias(ahora, DIAS_POR_VENCER),
    hoy,
    finSieteDias: sumarDias(hoy, 8),
    finTreintaDias: sumarDias(hoy, DIAS_POR_VENCER + 1),
  };
}

export interface ClientePorVencerSnapshot {
  id: string;
  ordenId: string;
  ordenNumero: number;
  clienteId: string;
  clienteNombre: string;
  clienteTelefono: string;
  aceptaContacto: boolean;
  sedeDireccion: string;
  municipio: string;
  servicioNombre: string;
  ultimaVisita: string;
  proximaVisita: string;
  diasRestantes: number;
}

export class ClientePorVencer {
  private constructor(private readonly props: ClientePorVencerSnapshot) {}

  /** Reconstruye un registro de cliente próximo a vencer sin revalidar. */
  static restaurar(props: ClientePorVencerSnapshot): ClientePorVencer {
    return new ClientePorVencer({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  estaVencido(): boolean {
    return this.props.diasRestantes < 0;
  }

  toDto(): ClientePorVencerSnapshot {
    return { ...this.props };
  }
}
