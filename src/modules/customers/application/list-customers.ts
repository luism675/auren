import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type {
  ClienteResumenDto,
  ClientesListResponse,
  FiltrosClientes,
  UbicacionBarrioConteo,
  UbicacionMunicipioConteo,
} from "../contracts";
import { normalizarClaveTexto } from "../domain/colombia-locations";
import type { ClienteRepository } from "../domain/customer-repository";

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

function construirUbicaciones(todos: ClienteResumenDto[]): {
  municipios: UbicacionMunicipioConteo[];
  barrios: UbicacionBarrioConteo[];
} {
  const porMunicipio = new Map<string, { nombre: string; clientes: Set<string> }>();
  const porBarrio = new Map<string, { nombre: string; municipio: string; clientes: Set<string> }>();

  for (const cliente of todos) {
    for (const sede of cliente.sedes) {
      const claveMun = normalizarClaveTexto(sede.municipio);
      if (claveMun) {
        const actual = porMunicipio.get(claveMun) ?? {
          nombre: sede.municipio,
          clientes: new Set(),
        };
        actual.clientes.add(cliente.id);
        porMunicipio.set(claveMun, actual);
      }

      const barrio = sede.barrio?.trim() ?? "";
      const claveBarrio = normalizarClaveTexto(barrio);
      if (claveMun && claveBarrio) {
        const clave = `${claveMun}::${claveBarrio}`;
        const actual = porBarrio.get(clave) ?? {
          nombre: barrio,
          municipio: sede.municipio,
          clientes: new Set(),
        };
        actual.clientes.add(cliente.id);
        porBarrio.set(clave, actual);
      }
    }
  }

  const municipios = [...porMunicipio.values()]
    .map((m) => ({ nombre: m.nombre, clientes: m.clientes.size }))
    .sort((a, b) => b.clientes - a.clientes || a.nombre.localeCompare(b.nombre, "es"));

  const barrios = [...porBarrio.values()]
    .map((b) => ({ nombre: b.nombre, municipio: b.municipio, clientes: b.clientes.size }))
    .sort((a, b) => b.clientes - a.clientes || a.nombre.localeCompare(b.nombre, "es"));

  return { municipios, barrios };
}

export class ListarClientes {
  constructor(private readonly repo: ClienteRepository) {}

  async ejecutar(filtros: FiltrosClientes, actor: Actor): Promise<ClientesListResponse> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar clientes");
    }

    const todos = (await this.repo.listarTodos()).map((c) => c.toDto());
    const q = normalizarClaveTexto(filtros.q ?? "");
    const qDigitos = soloDigitos(q);
    const claveMunicipio = normalizarClaveTexto(filtros.municipio ?? "");
    const claveBarrio = normalizarClaveTexto(filtros.barrio ?? "");

    const filtrados = todos.filter((cliente) => {
      if (filtros.tipo && filtros.tipo !== "TODOS" && cliente.tipo !== filtros.tipo) {
        return false;
      }
      if (filtros.consentimiento === "SI" && !cliente.aceptaContacto) {
        return false;
      }
      if (claveMunicipio || claveBarrio) {
        const coincideUbicacion = cliente.sedes.some(
          (s) =>
            (!claveMunicipio || normalizarClaveTexto(s.municipio) === claveMunicipio) &&
            (!claveBarrio || normalizarClaveTexto(s.barrio ?? "") === claveBarrio),
        );
        if (!coincideUbicacion) return false;
      }
      if (!q) return true;

      const nombreCompleto = normalizarClaveTexto(`${cliente.nombre} ${cliente.apellido ?? ""}`);
      const razon = normalizarClaveTexto(cliente.razonSocial ?? "");
      const doc = normalizarClaveTexto(cliente.documento ?? "");
      const correo = normalizarClaveTexto(cliente.correo ?? "");
      const coincideTexto =
        nombreCompleto.includes(q) ||
        razon.includes(q) ||
        doc.includes(q) ||
        correo.includes(q) ||
        cliente.sedes.some(
          (s) =>
            normalizarClaveTexto(s.direccion).includes(q) ||
            normalizarClaveTexto(s.municipio).includes(q) ||
            normalizarClaveTexto(s.barrio ?? "").includes(q),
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
      ubicaciones: construirUbicaciones(todos),
    };
  }
}
