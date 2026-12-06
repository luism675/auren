import type { LogAuditoriaDto, ValorAuditoria } from "../../contracts";
import { formatAreaM2, formatCop, formatFechaHora } from "@/shared/presentation/format";
import type { BadgeProps } from "@/shared/presentation/ui/badge";
import { formatDuracion } from "./badge-accion-auditoria";

const ETIQUETAS_CAMPO: Record<string, string> = {
  numero: "Número de orden",
  estado: "Estado",
  servicio: "Servicio",
  tecnico: "Operario asignado",
  valorCotizado: "Valor cotizado",
  precioBase: "Precio base",
  precioMinM2: "Precio mín. / m²",
  precioMaxM2: "Precio máx. / m²",
  areaM2: "Área",
  descuentoValor: "Descuento",
  descuentoPorcentaje: "Descuento",
  cuponCodigo: "Cupón / Referido",
  metodoPagoAcordado: "Método de pago acordado",
  estadoPago: "Estado de pago",
  estadoCaja: "Estado de caja",
  valorPagado: "Valor pagado",
  totalFinal: "Total final",
  frecuenciaRefuerzoDias: "Frecuencia de refuerzo (días)",
  requiereCertificado: "Requiere certificado",
  inicioReal: "Inicio real",
  deletedAt: "Registro archivado",
  telefono: "Teléfono",
  nombre: "Nombre",
  apellido: "Apellido",
  razonSocial: "Razón social",
  documento: "Documento",
  correo: "Correo",
  email: "Correo",
  dispositivo: "Dispositivo",
  rol: "Rol",
  metodo: "Método de pago",
  referencia: "Referencia",
  numeroFactura: "Número de factura",
  activa: "Sesión activa",
  duracionMinutos: "Duración",
  tipo: "Tipo",
  archivo: "Archivo",
  aceptaContacto: "Acepta contacto",
  municipio: "Municipio",
  activo: "Activo",
  motivo: "Motivo",
  notas: "Notas",
  sede: "Sede",
  sedesCount: "Cantidad de sedes",
  fechaProgramada: "Fecha programada",
  cliente: "Cliente",
  observaciones: "Observaciones",
  observacionFinal: "Observación final",
  valor: "Valor",
  descripcion: "Descripción",
  direccion: "Dirección",
  barrio: "Barrio",
  tipoLugar: "Tipo de lugar",
  linkMaps: "Enlace de Maps",
  contactoNombre: "Contacto en sitio",
  contactoTelefono: "Teléfono de contacto",
  saldoPendiente: "Saldo pendiente",
  pagadoEn: "Fecha de pago",
};

const ETIQUETAS_ENUM: Record<string, string> = {
  ADMIN: "Administrador",
  ASESOR: "Asesor",
  TECNICO: "Operario",
  NUEVO: "Nuevo",
  PROGRAMADO: "Programado",
  EN_PROCESO: "En proceso",
  FINALIZADO: "Finalizado",
  CANCELADO: "Cancelado",
  REPROGRAMADO: "Reprogramado",
  CONFIRMADA: "Confirmada",
  EN_EJECUCION: "En ejecución",
  COMPLETADA: "Completada",
  CANCELADA: "Cancelada",
  REPROGRAMADA: "Reprogramada",
  COTIZADO: "Cotizado",
  POR_CONFIRMAR: "Por confirmar",
  PENDIENTE: "Pendiente",
  PARCIAL: "Parcial",
  PAGADO: "Pagado",
  EFECTIVO: "Efectivo",
  TRANSFERENCIA: "Transferencia",
  NEQUI: "Nequi",
  DAVIPLATA: "Daviplata",
  TARJETA: "Tarjeta",
  OTRO: "Otro",
  EMPRESA: "Empresa",
  PERSONA: "Persona",
  ANTES: "Antes",
  DESPUES: "Después",
};

const ETIQUETAS_ENTIDAD: Record<string, string> = {
  OrdenServicio: "Orden de servicio",
  Servicio: "Servicio",
  Cliente: "Cliente",
  Usuario: "Usuario",
  Cobro: "Cobro",
  Sesion: "Sesión",
  SesionAuth: "Sesión",
  Evidencia: "Evidencia",
};

const CLAVES_MONEDA = new Set([
  "valor",
  "valorCotizado",
  "valorPagado",
  "precioBase",
  "precioMinM2",
  "precioMaxM2",
  "descuentoValor",
  "totalFinal",
  "saldoPendiente",
]);

const ISO_TIMESTAMP_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/;
const numberFormatter = new Intl.NumberFormat("es-CO");
const pluralRules = new Intl.PluralRules("es-CO");

export function formatEntero(valor: number): string {
  if (!Number.isFinite(valor)) return "0";
  return numberFormatter.format(valor);
}

export function etiquetaTipoEntidad(entidadTipo: string): string {
  const conocido = ETIQUETAS_ENTIDAD[entidadTipo];
  if (conocido) return conocido;
  return entidadTipo.replace(/([a-z])([A-Z])/g, "$1 $2").trim();
}

export function formatNombreCampo(clave: string): string {
  const matchSede = /^sede_(\d+)_(.+)$/.exec(clave);
  if (matchSede && matchSede[1] && matchSede[2]) {
    const num = matchSede[1];
    const campo = matchSede[2];
    const etiquetaCampo = campo === "activa" ? "Activa" : formatNombreCampo(campo);
    return `Sede ${num} · ${etiquetaCampo}`;
  }
  const conocido = ETIQUETAS_CAMPO[clave];
  if (conocido) return conocido;
  const separado = clave.replace(/([a-z])([A-Z])/g, "$1 $2").trim();
  return `${separado.charAt(0).toUpperCase()}${separado.slice(1)}`;
}

export function esValorVacio(valor: ValorAuditoria): boolean {
  return valor === null || (typeof valor === "string" && valor.trim() === "");
}

export function formatValorCampo(clave: string, valor: ValorAuditoria): string {
  if (esValorVacio(valor)) return "Sin registro";
  if (typeof valor === "boolean") return valor ? "Sí" : "No";
  const claveBase = clave.replace(/^sede_\d+_/, "");
  if (typeof valor === "number") {
    if (claveBase === "numero") return `#${valor}`;
    if (claveBase === "areaM2") return formatAreaM2(valor);
    if (claveBase === "duracionMinutos") return formatDuracion(valor);
    if (claveBase === "descuentoPorcentaje") return `${numberFormatter.format(valor)}%`;
    if (CLAVES_MONEDA.has(claveBase) || /precio|valor/i.test(claveBase)) return formatCop(valor);
    return numberFormatter.format(valor);
  }
  const texto = String(valor);
  if (ISO_TIMESTAMP_REGEX.test(texto) && !Number.isNaN(Date.parse(texto))) {
    return formatFechaHora(texto);
  }
  return ETIQUETAS_ENUM[texto] ?? texto;
}

export type EstadoDiff = "eliminado" | "agregado" | "modificado" | "igual";

export interface FilaDiff {
  clave: string;
  etiqueta: string;
  estado: EstadoDiff;
  textoAntes: string;
  textoDespues: string;
  antesVacio: boolean;
  despuesVacio: boolean;
}

export interface SnapshotCampo {
  clave: string;
  etiqueta: string;
  texto: string;
  vacio: boolean;
}

export type VistaDetalleCambios =
  | { modo: "vacio" }
  | { modo: "solo-despues"; campos: SnapshotCampo[] }
  | { modo: "solo-antes"; campos: SnapshotCampo[] }
  | { modo: "comparacion"; cambios: FilaDiff[]; sinCambios: FilaDiff[] };

export const DIFF_BADGE: Record<
  EstadoDiff,
  { label: string; variant: NonNullable<BadgeProps["variant"]>; dot: boolean }
> = {
  eliminado: { label: "Eliminado", variant: "destructive", dot: true },
  agregado: { label: "Nuevo", variant: "success", dot: true },
  modificado: { label: "Modificado", variant: "warning", dot: true },
  igual: { label: "Sin cambio", variant: "neutral", dot: false },
};

function normalizarComparable(valor: ValorAuditoria): string | number | boolean {
  if (esValorVacio(valor)) return "";
  return valor as string | number | boolean;
}

function mapearSnapshot(obj: Record<string, ValorAuditoria>): SnapshotCampo[] {
  return Object.entries(obj).map(([clave, raw]) => {
    const valor = raw ?? null;
    return {
      clave,
      etiqueta: formatNombreCampo(clave),
      texto: formatValorCampo(clave, valor),
      vacio: esValorVacio(valor),
    };
  });
}

export function analizarDetalleCambios(log: LogAuditoriaDto): VistaDetalleCambios {
  const tieneAntesObj = log.antes !== null && Object.keys(log.antes).length > 0;
  const tieneDespuesObj = log.despues !== null && Object.keys(log.despues).length > 0;

  if (!tieneAntesObj && !tieneDespuesObj) {
    return { modo: "vacio" };
  }
  if (!tieneAntesObj && log.despues) {
    return { modo: "solo-despues", campos: mapearSnapshot(log.despues) };
  }
  if (tieneAntesObj && !tieneDespuesObj && log.antes) {
    return { modo: "solo-antes", campos: mapearSnapshot(log.antes) };
  }

  const antesObj = log.antes ?? {};
  const despuesObj = log.despues ?? {};
  const claves = Array.from(new Set([...Object.keys(antesObj), ...Object.keys(despuesObj)]));

  const cambios: FilaDiff[] = [];
  const sinCambios: FilaDiff[] = [];

  for (const clave of claves) {
    const enAntes = Object.prototype.hasOwnProperty.call(antesObj, clave);
    const enDespues = Object.prototype.hasOwnProperty.call(despuesObj, clave);
    const valorAntes = enAntes ? (antesObj[clave] ?? null) : null;
    const valorDespues = enDespues ? (despuesObj[clave] ?? null) : null;
    const etiqueta = formatNombreCampo(clave);

    if (enAntes && !enDespues) {
      cambios.push({
        clave,
        etiqueta,
        estado: "eliminado",
        textoAntes: formatValorCampo(clave, valorAntes),
        textoDespues: "Eliminado",
        antesVacio: esValorVacio(valorAntes),
        despuesVacio: false,
      });
      continue;
    }

    if (!enAntes && enDespues) {
      cambios.push({
        clave,
        etiqueta,
        estado: "agregado",
        textoAntes: "No existía",
        textoDespues: formatValorCampo(clave, valorDespues),
        antesVacio: true,
        despuesVacio: esValorVacio(valorDespues),
      });
      continue;
    }

    const cambio = normalizarComparable(valorAntes) !== normalizarComparable(valorDespues);
    const fila: FilaDiff = {
      clave,
      etiqueta,
      estado: cambio ? "modificado" : "igual",
      textoAntes: formatValorCampo(clave, valorAntes),
      textoDespues: formatValorCampo(clave, valorDespues),
      antesVacio: esValorVacio(valorAntes),
      despuesVacio: esValorVacio(valorDespues),
    };

    if (cambio) cambios.push(fila);
    else sinCambios.push(fila);
  }

  return { modo: "comparacion", cambios, sinCambios };
}

export function pluralizar(count: number, singular: string, plural: string): string {
  const safeCount = Number.isFinite(count) ? count : 0;
  const label = pluralRules.select(safeCount) === "one" ? singular : plural;
  return `${formatEntero(safeCount)} ${label}`;
}
