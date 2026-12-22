import { normalizarBusqueda } from "@/shared/domain/search-text";
import type { Sede } from "../domain/branch";
import { Cliente, type ClienteSnapshot } from "../domain/customer";
import type {
  ClienteRepository,
  ConteoUbicaciones,
  CriterioClientes,
  ResumenClientes,
} from "../domain/customer-repository";

interface StoredCliente {
  snapshot: ClienteSnapshot;
  deletedAt: string | null;
}

function cloneSnapshot(c: ClienteSnapshot): ClienteSnapshot {
  return { ...c, sedes: c.sedes.map((s) => ({ ...s })) };
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

function cumpleCriterio(c: ClienteSnapshot, criterio: CriterioClientes): boolean {
  if (criterio.tipo && c.tipo !== criterio.tipo) return false;
  if (criterio.soloConsentimiento && !c.aceptaContacto) return false;

  const municipio = normalizarBusqueda(criterio.municipio);
  const barrio = normalizarBusqueda(criterio.barrio);
  const enUbicacion = c.sedes.some(
    (s) =>
      (!municipio || normalizarBusqueda(s.municipio) === municipio) &&
      (!barrio || normalizarBusqueda(s.barrio ?? "") === barrio),
  );
  if ((municipio || barrio) && !enUbicacion) return false;

  const texto = normalizarBusqueda(criterio.texto);
  if (!texto) return true;
  const digitos = soloDigitos(texto);
  if (digitos && soloDigitos(c.telefono).includes(digitos)) return true;
  return [
    `${c.nombre} ${c.apellido ?? ""}`,
    c.razonSocial,
    c.documento,
    c.correo,
    ...c.sedes.flatMap((s) => [s.direccion, s.municipio, s.barrio]),
  ].some((campo) => normalizarBusqueda(campo ?? "").includes(texto));
}

/** Solo para tests. */
export class InMemoryClienteRepository implements ClienteRepository {
  private readonly items = new Map<string, StoredCliente>();

  async guardar(cliente: Cliente): Promise<void> {
    this.items.set(cliente.id, {
      snapshot: cloneSnapshot(cliente.toDto()),
      deletedAt: cliente.deletedAt,
    });
  }

  async buscarPorId(id: string): Promise<Cliente | null> {
    const match = this.items.get(id);
    if (!match || match.deletedAt !== null) return null;
    return Cliente.restaurar(cloneSnapshot(match.snapshot), null);
  }

  async buscarPorSedeId(sedeId: string): Promise<{ cliente: Cliente; sede: Sede } | null> {
    for (const entry of this.items.values()) {
      if (entry.snapshot.sedes.some((s) => s.id === sedeId)) {
        const cliente = Cliente.restaurar(cloneSnapshot(entry.snapshot), entry.deletedAt);
        const sede = cliente.buscarSede(sedeId);
        if (sede) return { cliente, sede };
      }
    }
    return null;
  }

  async listarPagina(
    criterio: CriterioClientes,
    rango: { skip: number; take: number },
  ): Promise<{ clientes: Cliente[]; total: number }> {
    const filtrados = this.activos()
      .reverse()
      .filter((c) => cumpleCriterio(c, criterio))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return {
      clientes: filtrados
        .slice(rango.skip, rango.skip + rango.take)
        .map((c) => Cliente.restaurar(cloneSnapshot(c), null)),
      total: filtrados.length,
    };
  }

  async resumir(): Promise<ResumenClientes> {
    const activos = this.activos();
    return {
      total: activos.length,
      personas: activos.filter((c) => c.tipo === "PERSONA").length,
      empresas: activos.filter((c) => c.tipo === "EMPRESA").length,
      conConsentimiento: activos.filter((c) => c.aceptaContacto).length,
    };
  }

  async contarPorUbicacion(): Promise<ConteoUbicaciones> {
    const municipios = new Map<string, { nombre: string; ids: Set<string> }>();
    const barrios = new Map<string, { nombre: string; municipio: string; ids: Set<string> }>();
    for (const { id, sedes } of this.activos().reverse()) {
      for (const { municipio, barrio } of sedes) {
        const clave = normalizarBusqueda(municipio);
        if (!clave) continue;
        const grupo = municipios.get(clave) ?? { nombre: municipio, ids: new Set() };
        municipios.set(clave, { ...grupo, ids: grupo.ids.add(id) });

        const claveBarrio = normalizarBusqueda(barrio ?? "");
        if (!barrio || !claveBarrio) continue;
        const claveGrupo = `${clave}::${claveBarrio}`;
        const sub = barrios.get(claveGrupo) ?? { nombre: barrio.trim(), municipio, ids: new Set() };
        barrios.set(claveGrupo, { ...sub, ids: sub.ids.add(id) });
      }
    }
    return {
      municipios: [...municipios.values()].map(({ ids, ...m }) => ({ ...m, clientes: ids.size })),
      barrios: [...barrios.values()].map(({ ids, ...b }) => ({ ...b, clientes: ids.size })),
    };
  }

  async existePorTelefono(telefono: string, excluirId?: string): Promise<boolean> {
    const digits = soloDigitos(telefono);
    if (!digits) return false;
    return this.activos().some((c) => c.id !== excluirId && soloDigitos(c.telefono) === digits);
  }

  private activos(): ClienteSnapshot[] {
    return [...this.items.values()].filter((e) => e.deletedAt === null).map((e) => e.snapshot);
  }

  async listarCodigosReferido(): Promise<string[]> {
    return [...this.items.values()].map((entry) => entry.snapshot.codigoReferido);
  }
}
