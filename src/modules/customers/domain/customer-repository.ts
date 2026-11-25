import type { Sede } from "./branch";
import type { Cliente } from "./customer";

/** Puerto de persistencia de clientes y sus sedes. */
export interface ClienteRepository {
  guardar(cliente: Cliente): Promise<void>;
  buscarPorId(id: string): Promise<Cliente | null>;
  buscarPorSedeId(sedeId: string): Promise<{ cliente: Cliente; sede: Sede } | null>;
  listarTodos(): Promise<Cliente[]>;
  existePorTelefono(telefono: string): Promise<boolean>;
  listarCodigosReferido(): Promise<string[]>;
}
