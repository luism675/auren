import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { ClientesListResponse, FiltrosClientes } from "../contracts";
import type { ClienteRepository } from "../domain/customer-repository";

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

export class ListarClientes {
  constructor(private readonly repo: ClienteRepository) {}

  async ejecutar(filtros: FiltrosClientes, actor: Actor): Promise<ClientesListResponse> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar clientes");
    }

    const todos = (await this.repo.listarTodos()).map((c) => c.toDto());
    const q = filtros.q?.trim().toLowerCase() ?? "";
    const qDigitos = soloDigitos(q);

    const filtrados = todos.filter((cliente) => {
      if (filtros.tipo && filtros.tipo !== "TODOS" && cliente.tipo !== filtros.tipo) {
        return false;
      }
      if (filtros.consentimiento === "SI" && !cliente.aceptaContacto) {
        return false;
      }
      if (!q) return true;

      const nombreCompleto = `${cliente.nombre} ${cliente.apellido ?? ""}`.toLowerCase();
      const razon = (cliente.razonSocial ?? "").toLowerCase();
      const doc = (cliente.documento ?? "").toLowerCase();
      const correo = (cliente.correo ?? "").toLowerCase();
      const coincideTexto =
        nombreCompleto.includes(q) ||
        razon.includes(q) ||
        doc.includes(q) ||
        correo.includes(q) ||
        cliente.sedes.some(
          (s) =>
            s.direccion.toLowerCase().includes(q) ||
            s.municipio.toLowerCase().includes(q),
        );
      const coincideTelefono =
        qDigitos.length > 0 && soloDigitos(cliente.telefono).includes(qDigitos);

      return coincideTexto || coincideTelefono;
    });

    const ordenados = [...filtrados].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    return {
      items: ordenados,
      total: ordenados.length,
      resumen: {
        total: todos.length,
        personas: todos.filter((c) => c.tipo === "PERSONA").length,
        empresas: todos.filter((c) => c.tipo === "EMPRESA").length,
        conConsentimiento: todos.filter((c) => c.aceptaContacto).length,
      },
    };
  }
}
