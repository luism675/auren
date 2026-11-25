"use client";

import type { ReactNode } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Calendar, CheckCircle2, MapPin, Printer, ShieldCheck, User } from "lucide-react";
import {
  solicitarServicioPortalSchema,
  type PortalEmpresaDto,
  type PortalHistorialItemDto,
  type PortalSedeDto,
  type PortalServicioDisponibleDto,
  type SolicitarServicioPortalInput,
} from "../../contracts";
import { useSolicitarServicioPortal } from "../hooks/use-portal";
import { ApiError } from "@/shared/presentation/api-client";
import { formatFecha, formatRangoM2 } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const COLOR_DEFAULT = "#0F3D2E";
const CAMPOS_SOLICITUD = new Set<string>(["sedeId", "servicioId", "fechaPreferida", "notas"]);

function resolverColor(color: string): string {
  const limpio = color.trim();
  return HEX_COLOR_REGEX.test(limpio) ? limpio : COLOR_DEFAULT;
}

function esColorClaro(hex: string): boolean {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.62;
}

function obtenerIniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  const primera = palabras[0]?.[0] ?? "A";
  const segunda = palabras[1]?.[0] ?? palabras[0]?.[1] ?? "U";
  return `${primera}${segunda}`.toUpperCase();
}

function fechaHoyBogota(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function Campo({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export interface ModalSolicitudPortalProps {
  open: boolean;
  token: string;
  sedes: PortalSedeDto[];
  servicios: PortalServicioDisponibleDto[];
  colorPrimario: string;
  onClose: () => void;
}

function FormularioSolicitudPortal({ token, sedes, servicios, colorPrimario, onClose }: Omit<ModalSolicitudPortalProps, "open">) {
  const solicitarServicio = useSolicitarServicioPortal(token);
  const colorActivo = resolverColor(colorPrimario);
  const textoContraste = esColorClaro(colorActivo) ? "#111A16" : "#FFFFFF";
  const minFecha = fechaHoyBogota();

  const { register, handleSubmit, setError, formState: { errors } } = useForm<SolicitarServicioPortalInput>({
    resolver: zodResolver(solicitarServicioPortalSchema),
    mode: "onTouched",
    defaultValues: {
      sedeId: sedes.length === 1 ? (sedes[0]?.id ?? "") : "",
      servicioId: "",
      fechaPreferida: "",
      notas: "",
    },
  });

  async function onSubmit(values: SolicitarServicioPortalInput) {
    try {
      const res = await solicitarServicio.mutateAsync(values);
      toast.success(res.mensaje || "Su solicitud fue registrada correctamente");
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path && CAMPOS_SOLICITUD.has(detail.path)) {
            setError(detail.path as FieldPath<SolicitarServicioPortalInput>, { message: detail.message });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos enviar su solicitud. Revise su conexión e intente nuevamente.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Campo id="solicitud-sede" label="Dirección de la visita" error={errors.sedeId?.message}>
        <Select id="solicitud-sede" className="min-h-11 text-base sm:text-sm" aria-invalid={Boolean(errors.sedeId)} aria-describedby={errors.sedeId ? "solicitud-sede-error" : undefined} {...register("sedeId")}>
          <option value="">Seleccione una dirección</option>
          {sedes.map((sede) => (
            <option key={sede.id} value={sede.id}>
              {sede.nombre ? `${sede.nombre} — ${sede.direccion} (${sede.municipio})` : `${sede.direccion} (${sede.municipio})`}
            </option>
          ))}
        </Select>
      </Campo>

      <Campo id="solicitud-servicio" label="Servicio que necesita" error={errors.servicioId?.message}>
        <Select id="solicitud-servicio" className="min-h-11 text-base sm:text-sm" aria-invalid={Boolean(errors.servicioId)} aria-describedby={errors.servicioId ? "solicitud-servicio-error" : undefined} {...register("servicioId")}>
          <option value="">Seleccione un servicio</option>
          {servicios.map((servicio) => (
            <option key={servicio.id} value={servicio.id}>
              {servicio.nombre} — {formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2)}
            </option>
          ))}
        </Select>
      </Campo>

      <Campo id="solicitud-fecha" label="Fecha preferida (opcional)" hint="Nuestro equipo confirmará con usted la fecha y hora exacta de la visita." error={errors.fechaPreferida?.message}>
        <Input id="solicitud-fecha" type="date" min={minFecha} className="min-h-11 text-base sm:text-sm" aria-invalid={Boolean(errors.fechaPreferida)} aria-describedby={errors.fechaPreferida ? "solicitud-fecha-error" : "solicitud-fecha-hint"} {...register("fechaPreferida")} />
      </Campo>

      <Campo id="solicitud-notas" label="Indicaciones adicionales (opcional)" error={errors.notas?.message}>
        <Textarea id="solicitud-notas" rows={3} className="text-base sm:text-sm" placeholder="Ej. Horario preferido en la mañana, acceso por portería o detalle de la situación..." aria-invalid={Boolean(errors.notas)} aria-describedby={errors.notas ? "solicitud-notas-error" : undefined} {...register("notas")} />
      </Campo>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose} disabled={solicitarServicio.isPending} className="min-h-11 touch-manipulation select-none">Cancelar</Button>
        <Button type="submit" disabled={solicitarServicio.isPending || sedes.length === 0} className="min-h-11 touch-manipulation select-none" style={{ backgroundColor: colorActivo, color: textoContraste }}>
          {solicitarServicio.isPending ? "Guardando..." : "Solicitar servicio"}
        </Button>
      </div>
    </form>
  );
}

export function ModalSolicitudPortal({ open, token, sedes, servicios, colorPrimario, onClose }: ModalSolicitudPortalProps) {
  return (
    <Dialog size="md" open={open} onClose={onClose} title="Solicitar nuevo servicio" description="Indíquenos el servicio y la dirección donde desea recibir la visita.">
      <FormularioSolicitudPortal key={open ? "open" : "closed"} token={token} sedes={sedes} servicios={servicios} colorPrimario={colorPrimario} onClose={onClose} />
    </Dialog>
  );
}

export interface ModalCertificadoPortalProps {
  item: PortalHistorialItemDto | null;
  clienteNombre: string;
  empresa: PortalEmpresaDto;
  onClose: () => void;
}

export function ModalCertificadoPortal({ item, clienteNombre, empresa, onClose }: ModalCertificadoPortalProps) {
  const colorActivo = resolverColor(empresa.colorPrimario);
  const textoContraste = esColorClaro(colorActivo) ? "#111A16" : "#FFFFFF";

  return (
    <Dialog size="md" open={item !== null} onClose={onClose} title="Certificado de servicio" description="Comprobante de la visita ejecutada y certificada.">
      {item ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs print:border-foreground/30 print:shadow-none">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-subtle/50">
                  {empresa.logoRuta ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element -- Los logos pueden almacenarse como data URL o ruta local directa */}
                      <img src={empresa.logoRuta} alt={`Logotipo de ${empresa.nombre}`} className="h-full w-full object-contain p-1" />
                    </>
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-sm font-semibold" style={{ backgroundColor: colorActivo, color: textoContraste }} aria-hidden="true">
                      {obtenerIniciales(empresa.nombre)}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{empresa.nombre}</p>
                  <p className="text-xs text-muted-foreground">Constancia sanitaria de servicio</p>
                </div>
              </div>
              <Badge variant={item.certificadoCodigo ? "success" : "neutral"} dot>{item.certificadoCodigo ? "Emitido" : "En trámite"}</Badge>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-subtle/55 px-3.5 py-2.5">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>Código de certificado</span>
              </span>
              <span className="font-mono text-sm font-semibold text-foreground">{item.certificadoCodigo ?? "Pendiente de emisión"}</span>
            </div>

            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div className="space-y-0.5 sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Cliente</dt>
                <dd className="font-semibold text-foreground">{clienteNombre}</dd>
              </div>
              <div className="space-y-0.5 sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Servicio realizado</dt>
                <dd className="font-medium text-foreground">{item.servicioNombre}</dd>
              </div>
              <div className="space-y-0.5 sm:col-span-2">
                <dt className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Dirección atendida</span></dt>
                <dd className="text-foreground">{item.sedeDireccion} · {item.municipio}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="flex items-center gap-1 text-xs text-muted-foreground"><Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Fecha del servicio</span></dt>
                <dd className="font-medium text-foreground tabular-nums">{formatFecha(item.fechaServicio)}</dd>
              </div>
              <div className="space-y-0.5">
                <dt className="flex items-center gap-1 text-xs text-muted-foreground"><User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Profesional asignado</span></dt>
                <dd className="text-foreground">{item.tecnicoNombre ?? "Equipo técnico"}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                <span>Visita <span className="font-mono">#{item.ordenNumero}</span></span>
              </span>
              {item.certificadoEmitidoEn ? <span>Emitido el {formatFecha(item.certificadoEmitidoEn)}</span> : null}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end print:hidden">
            <Button type="button" variant="outline" onClick={onClose} className="min-h-11 touch-manipulation select-none">Cerrar</Button>
            <Button type="button" onClick={() => window.print()} className="min-h-11 touch-manipulation select-none" style={{ backgroundColor: colorActivo, color: textoContraste }}>
              <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Imprimir / Guardar PDF</span>
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}
