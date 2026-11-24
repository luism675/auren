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
