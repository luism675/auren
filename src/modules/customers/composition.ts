import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { CrearCliente } from "./application/create-customer";
import { ObtenerCliente } from "./application/get-customer";
import { ListarClientes } from "./application/list-customers";
import type { ClienteResumenDto, SedeDto } from "./contracts";
import { CryptoCodigoReferidoGenerator } from "./infrastructure/crypto-referral-code-generator";
import { MockClienteRepository } from "./infrastructure/mock-customer-repository";

/** Puerto de solo lectura para consultar clientes y sedes desde otros slices. */
export interface ClientesQuery {
  obtenerResumen(id: string): Promise<ClienteResumenDto | null>;
  existePorTelefono(telefono: string): Promise<boolean>;
  obtenerSede(sedeId: string): Promise<{ cliente: ClienteResumenDto; sede: SedeDto } | null>;
}

/** Fábrica principal de casos de uso del slice customers. */
export function makeCustomers() {
  const repo = new MockClienteRepository();
  const codigos = new CryptoCodigoReferidoGenerator();
  const ids = new UuidGenerator();
  const clock = new SystemClock();

  return {
    listarClientes: new ListarClientes(repo),
    crearCliente: new CrearCliente(repo, codigos, ids, clock),
    obtenerCliente: new ObtenerCliente(repo),
  };
}

/** Fábrica del puerto de consulta de clientes y sedes. */
export function makeClientesQuery(): ClientesQuery {
  const repo = new MockClienteRepository();

  return {
    async obtenerResumen(id: string) {
      const cliente = await repo.buscarPorId(id);
      return cliente ? cliente.toDto() : null;
    },
    async existePorTelefono(telefono: string) {
      return repo.existePorTelefono(telefono);
    },
    async obtenerSede(sedeId: string) {
      const match = await repo.buscarPorSedeId(sedeId);
      if (!match) return null;
      return { cliente: match.cliente.toDto(), sede: match.sede.toDto() };
    },
  };
}
