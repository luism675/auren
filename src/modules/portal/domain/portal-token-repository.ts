export interface PortalTokenRecord {
  id: string;
  clienteId: string;
  expiraEn: string;
  revocadoEn: string | null;
  ultimoUsoEn: string | null;
  createdAt: string;
}

/** Puerto: el dominio define qué necesita de la persistencia de enlaces del portal. */
export interface PortalTokenRepository {
  crear(input: {
    id: string;
    clienteId: string;
    tokenHash: string;
    expiraEn: Date;
    creadoPorId: string | null;
  }): Promise<PortalTokenRecord>;
  listarPorCliente(clienteId: string): Promise<PortalTokenRecord[]>;
  buscarPorId(id: string): Promise<PortalTokenRecord | null>;
  revocar(id: string, revocadoEn: Date): Promise<void>;
}
