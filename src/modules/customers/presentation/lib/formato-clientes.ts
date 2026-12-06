import type { ClienteResumenDto, TipoCliente } from "../../contracts";

export type FiltroTipoCliente = "todos" | TipoCliente;

export const FILTROS_TIPO_CLIENTE: readonly {
  valor: FiltroTipoCliente;
  etiqueta: string;
}[] = [
  { valor: "todos", etiqueta: "Todos" },
  { valor: "PERSONA", etiqueta: "Personas" },
  { valor: "EMPRESA", etiqueta: "Empresas" },
];

export function formatEntero(valor: number): string {
  return new Intl.NumberFormat("es-CO").format(valor);
}

export function getNombreCliente(cliente: ClienteResumenDto): string {
  if (cliente.tipo === "EMPRESA") {
    return cliente.razonSocial ?? cliente.nombre;
  }
  return [cliente.nombre, cliente.apellido].filter(Boolean).join(" ");
}

export function formatTelefonoVisual(telefono: string): string {
  const digitos = telefono.replace(/\D/g, "");
  if (digitos.length === 10) {
    return `${digitos.slice(0, 3)} ${digitos.slice(3, 6)} ${digitos.slice(6)}`;
  }
  return telefono;
}

export function getClienteMeta(cliente: ClienteResumenDto): {
  etiqueta: string;
  nombrePrincipal: string;
  documento: string;
  contacto: string | null;
} {
  const esEmpresa = cliente.tipo === "EMPRESA";
  const nombrePrincipal = getNombreCliente(cliente);
  const documento = cliente.documento ?? "Sin documento";
  const contacto = esEmpresa
    ? `${cliente.nombre}, ${formatTelefonoVisual(cliente.telefono)}`
    : null;

  return {
    etiqueta: esEmpresa ? "Empresa" : "Persona",
    nombrePrincipal,
    documento,
    contacto,
  };
}
