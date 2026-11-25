"use client";

import { Calendar, Globe, Layers, User } from "lucide-react";
import type { LogAuditoriaDto, ValorAuditoria } from "../../contracts";
import { BadgeRolUsuario } from "@/modules/identity/ui";
import { formatCop, formatFechaHora } from "@/shared/presentation/format";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeAccionAuditoria, etiquetaModulo } from "./badge-accion-auditoria";

export interface ModalDetalleLogProps {
  log: LogAuditoriaDto | null;
  onClose: () => void;
}

const ETIQUETAS_CAMPO: Record<string, string> = {
  numero: "Número de orden", estado: "Estado", servicio: "Servicio",
  tecnico: "Operario asignado", valorCotizado: "Valor cotizado", precioBase: "Precio base",
  precioMinM2: "Precio mín. / m²", precioMaxM2: "Precio máx. / m²", areaM2: "Área (m²)",
  descuentoValor: "Descuento", cuponCodigo: "Cupón / Referido",
  metodoPagoAcordado: "Método de pago acordado", estadoPago: "Estado de pago",
  valorPagado: "Valor pagado",
  frecuenciaRefuerzoDias: "Frecuencia de refuerzo (días)", requiereCertificado: "Requiere certificado",
  inicioReal: "Inicio real", deletedAt: "Registro archivado", telefono: "Teléfono",
  nombre: "Nombre", dispositivo: "Dispositivo", rol: "Rol", metodo: "Método de pago",
  referencia: "Referencia", numeroFactura: "Número de factura", activa: "Sesión activa",
  duracionMinutos: "Duración (min)", tipo: "Tipo", archivo: "Archivo",
  aceptaContacto: "Acepta contacto", municipio: "Municipio", activo: "Activo",
  motivo: "Motivo", notas: "Notas", sede: "Sede",
  observacionFinal: "Observación final", valor: "Valor",
};

const numberFormatter = new Intl.NumberFormat("es-CO");

function formatNombreCampo(clave: string): string {
  const conocido = ETIQUETAS_CAMPO[clave];
  if (conocido) return conocido;
  const separado = clave.replace(/([a-z])([A-Z])/g, "$1 $2").trim();
  return `${separado.charAt(0).toUpperCase()}${separado.slice(1)}`;
}

function formatValorCampo(clave: string, valor: ValorAuditoria): string {
  if (valor === null) return "Sin valor";
  if (typeof valor === "boolean") return valor ? "Sí" : "No";
  if (typeof valor === "number") {
    if (clave === "numero") return `#${valor}`;
    if (/precio|valor/i.test(clave)) return formatCop(valor);
    return numberFormatter.format(valor);
  }
  return valor;
}

type EstadoDiff = "eliminado" | "agregado" | "modificado" | "igual";

interface FilaDiff {
  clave: string;
  estado: EstadoDiff;
  textoAntes: string;
  textoDespues: string;
}

const DIFF_STYLE: Record<
  EstadoDiff,
  {
    label: string;
    variant: NonNullable<BadgeProps["variant"]>;
    dot: boolean;
    rowClass: string;
    antesClass: string;
    despuesClass: string;
  }
> = {
  eliminado: {
    label: "Eliminado",
    variant: "destructive",
    dot: true,
    rowClass: "border-destructive/25 bg-destructive-soft/20",
    antesClass: "border-destructive/20 bg-destructive-soft text-destructive",
    despuesClass: "border-destructive/20 bg-destructive-soft text-destructive",
  },
  agregado: {
    label: "Nuevo",
    variant: "success",
    dot: true,
    rowClass: "border-success/25 bg-success-soft/20",
    antesClass: "border-border bg-surface-subtle/50 text-muted-foreground",
    despuesClass: "border-success/20 bg-success-soft text-success",
  },
  modificado: {
    label: "Modificado",
    variant: "warning",
    dot: true,
    rowClass: "border-warning/30 bg-warning-soft/25",
    antesClass: "border-destructive/20 bg-destructive-soft text-destructive",
    despuesClass: "border-success/20 bg-success-soft text-success",
  },
  igual: {
    label: "Sin cambio",
    variant: "neutral",
    dot: false,
    rowClass: "border-border bg-card",
    antesClass: "border-border bg-surface-subtle/50 text-muted-foreground",
    despuesClass: "border-border bg-surface-subtle/50 text-foreground",
  },
};

function construirDiffs(log: LogAuditoriaDto): FilaDiff[] {
  const antesObj = log.antes ?? {};
  const despuesObj = log.despues ?? {};
  const claves = Array.from(new Set([...Object.keys(antesObj), ...Object.keys(despuesObj)]));

  return claves.map((clave) => {
    const tieneAntes = Object.prototype.hasOwnProperty.call(antesObj, clave);
    const tieneDespues = Object.prototype.hasOwnProperty.call(despuesObj, clave);
    const valorAntes = tieneAntes ? (antesObj[clave] ?? null) : null;
    const valorDespues = tieneDespues ? (despuesObj[clave] ?? null) : null;

    if (tieneAntes && !tieneDespues) {
      return {
        clave,
        estado: "eliminado",
        textoAntes: formatValorCampo(clave, valorAntes),
        textoDespues: "Eliminado",
      };
    }
    if (!tieneAntes && tieneDespues) {
      return {
        clave,
        estado: "agregado",
        textoAntes: "No existía",
        textoDespues: formatValorCampo(clave, valorDespues),
      };
    }
    return {
      clave,
      estado: valorAntes !== valorDespues ? "modificado" : "igual",
      textoAntes: formatValorCampo(clave, valorAntes),
      textoDespues: formatValorCampo(clave, valorDespues),
    };
  });
}

export function ModalDetalleLog({ log, onClose }: ModalDetalleLogProps) {
  const diffs = log ? construirDiffs(log) : [];

  return (
    <Dialog
      open={log !== null}
      onClose={onClose}
      title={log ? log.entidadEtiqueta : "Detalle del evento"}
      description={log ? log.resumen : undefined}
      size="lg"
    >
      {log ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle/45 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <BadgeAccionAuditoria accion={log.accion} />
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-foreground">
                <Layers className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
                <span>{etiquetaModulo(log.modulo)}</span>
              </span>
              <span className="text-xs text-muted-foreground">{log.entidadTipo}</span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>{formatFechaHora(log.fechaEn)}</span>
            </div>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Usuario responsable</span>
              </dt>
              <dd className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="font-semibold text-foreground">{log.usuarioNombre}</span>
                <BadgeRolUsuario rol={log.usuarioRol} />
              </dd>
            </div>
            <div className="rounded-xl border border-border bg-card p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Globe className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Entidad y origen</span>
              </dt>
              <dd className="mt-1.5 space-y-0.5">
                <p className="font-medium text-foreground">{log.entidadEtiqueta}</p>
                <p className="font-mono text-xs text-muted-foreground">IP {log.ip}</p>
              </dd>
            </div>
          </dl>

          <div className="rounded-xl border border-border bg-card p-3.5">
            <p className="text-xs font-medium text-muted-foreground">Resumen</p>
            <p className="mt-1 text-sm leading-5 text-foreground">{log.resumen}</p>
          </div>

          <section aria-label="Comparación de cambios" className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-foreground">Cambios registrados</h3>
              <span className="text-xs text-muted-foreground tabular-nums">
                {diffs.length} {diffs.length === 1 ? "campo" : "campos"}
              </span>
            </div>

            {diffs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-surface-subtle/30 px-4 py-6 text-center text-sm text-muted-foreground">
                Este evento no registró valores antes o después.
              </div>
            ) : (
              <div className="space-y-2.5">
                {diffs.map((fila) => {
                  const cfg = DIFF_STYLE[fila.estado];
                  return (
                    <div key={fila.clave} className={cn("rounded-xl border p-3", cfg.rowClass)}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-foreground">
                          {formatNombreCampo(fila.clave)}
                        </span>
                        <Badge variant={cfg.variant} dot={cfg.dot}>
                          {cfg.label}
                        </Badge>
                      </div>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                        <div className={cn("rounded-lg border px-3 py-2", cfg.antesClass)}>
                          <p className="text-xs font-medium opacity-80">Antes</p>
                          <p className="mt-0.5 text-sm font-medium break-words tabular-nums">
                            {fila.textoAntes}
                          </p>
                        </div>
                        <div className={cn("rounded-lg border px-3 py-2", cfg.despuesClass)}>
                          <p className="text-xs font-medium opacity-80">Después</p>
                          <p className="mt-0.5 text-sm font-medium break-words tabular-nums">
                            {fila.textoDespues}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div className="flex justify-end border-t border-border pt-4">
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
