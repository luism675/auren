"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, CheckCircle2, ExternalLink, FileCheck2, History, KeyRound, Mail, MapPin, MessageCircle, Plus, ShieldCheck, User } from "lucide-react";
import type { PortalHistorialItemDto, PortalProximaVisitaDto } from "../../contracts";
import { usePortalVista } from "../hooks/use-portal";
import { BloqueReferidoPortal } from "../components/bloque-referido-portal";
import { BloqueValoracionPortal } from "../components/bloque-valoracion-portal";
import { ModalCertificadoPortal, ModalSolicitudPortal } from "../components/modal-solicitud-portal";
import { ApiError } from "@/shared/presentation/api-client";
import { formatFecha, formatFechaHora, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const COLOR_DEFAULT = "#0F3D2E";

function resolverTemaMarca(color: string | null | undefined): { fondo: string; texto: string } {
  const limpio = (color ?? "").trim();
  const fondo = HEX_COLOR_REGEX.test(limpio) ? limpio : COLOR_DEFAULT;
  const r = Number.parseInt(fondo.slice(1, 3), 16) / 255;
  const g = Number.parseInt(fondo.slice(3, 5), 16) / 255;
  const b = Number.parseInt(fondo.slice(5, 7), 16) / 255;
  return { fondo, texto: 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.62 ? "#111A16" : "#FFFFFF" };
}

function obtenerIniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  return `${palabras[0]?.[0] ?? "A"}${palabras[1]?.[0] ?? palabras[0]?.[1] ?? "U"}`.toUpperCase();
}

function urlExternaSegura(url: string | null): string | null {
  const limpio = (url ?? "").trim();
  return /^https?:\/\//i.test(limpio) ? limpio : null;
}

function DemoSwitcherFooter({ token }: { token: string }) {
  return (
    <nav aria-label="Vistas de demostración del portal" className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs text-muted-foreground print:hidden">
      <Link href="/portal/demo-cliente" className={cn("rounded-lg px-2 py-1 transition-colors duration-150 hover:text-foreground", token === "demo-cliente" && "font-medium text-foreground underline underline-offset-4")}>
        Vista Persona
      </Link>
      <span aria-hidden="true">·</span>
      <Link href="/portal/demo-empresa" className={cn("rounded-lg px-2 py-1 transition-colors duration-150 hover:text-foreground", token === "demo-empresa" && "font-medium text-foreground underline underline-offset-4")}>
        Vista Empresa
      </Link>
    </nav>
  );
}

function PortalSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-card">
        <div className="flex items-center gap-3">
          <Skeleton className="h-12 w-12 shrink-0" />
          <div className="flex-1 space-y-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-5 w-28" shape="pill" /></div>
        </div>
        <Skeleton className="h-7 w-56 max-w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-11 w-44" />
      </div>
      {[0, 1, 2].map((item) => (
        <Card key={item}>
          <CardHeader className="space-y-2"><Skeleton className="h-5 w-48" /><Skeleton className="h-4 w-64 max-w-full" /></CardHeader>
          <CardContent className="space-y-3"><Skeleton className="h-16 w-full" /><Skeleton className="h-11 w-full" /></CardContent>
        </Card>
      ))}
    </div>
  );
}

function BloqueProximaVisita({ visita, colorActivo, textoContraste, onSolicitar }: { visita: PortalProximaVisitaDto | null; colorActivo: string; textoContraste: string; onSolicitar: () => void }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle>Su próxima visita</CardTitle>
          {visita ? <Badge variant={visita.esRefuerzoSugerido ? "reprogrammed" : "info"} dot>{visita.estadoLabel}</Badge> : null}
        </div>
        <CardDescription>{visita ? "Detalles de la visita programada para su inmueble." : "Aún no tiene una visita programada."}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {visita ? (
          <div className="space-y-2.5 rounded-xl border border-border bg-surface-subtle/50 p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">{visita.servicioNombre}</p>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">#{visita.ordenNumero}</span>
            </div>
            <div className="space-y-1.5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2 text-foreground"><Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /><span className="tabular-nums">{formatFechaHora(visita.fechaProgramada)}</span></p>
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span>{visita.sedeDireccion} · {visita.municipio}</span></p>
            </div>
            {visita.esRefuerzoSugerido ? <p className="rounded-lg bg-reprogrammed-soft px-3 py-2 text-xs font-medium text-reprogrammed">Visita de refuerzo sugerida para mantener su espacio protegido.</p> : null}
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-surface-subtle/35 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
            Cuando necesite un nuevo servicio o refuerzo preventivo, puede solicitarlo aquí y nuestro equipo confirmará el horario con usted.
          </p>
        )}
        <Button type="button" onClick={onSolicitar} className="min-h-12 w-full touch-manipulation select-none text-sm font-medium" style={{ backgroundColor: colorActivo, color: textoContraste }}>
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" /><span>Solicitar nuevo servicio</span>
        </Button>
      </CardContent>
    </Card>
  );
}

export function PortalClientePage({ token }: { token: string }) {
  const { data, isLoading, isError, error, refetch } = usePortalVista(token);
  const [solicitudOpen, setSolicitudOpen] = useState(false);
  const [certificadoSeleccionado, setCertificadoSeleccionado] = useState<PortalHistorialItemDto | null>(null);
  const [valoracionAgradecida, setValoracionAgradecida] = useState<{ token: string; servicioNombre: string } | null>(null);

  if (isLoading) {
    return <main className="min-h-dvh bg-background"><div className="mx-auto max-w-xl px-4 py-5"><PortalSkeleton /></div></main>;
  }

  if (isError || !data) {
    const enlaceInvalido = error instanceof ApiError && (error.status === 401 || error.status === 403 || error.status === 404);
    const mensajeError = error instanceof ApiError ? error.message : "No pudimos cargar su información. Revise su conexión e intente nuevamente.";

    return (
      <main className="min-h-dvh bg-background">
        <div className="mx-auto max-w-xl space-y-5 px-4 py-8">
          {enlaceInvalido ? (
            <Card>
              <CardContent className="flex flex-col items-center px-6 py-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground"><KeyRound className="h-5 w-5" aria-hidden="true" /></div>
                <h1 className="text-lg font-semibold text-foreground">Enlace no disponible</h1>
                <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{mensajeError}</p>
              </CardContent>
            </Card>
          ) : (
            <EstadoError mensaje={mensajeError} onReintentar={() => void refetch()} />
          )}
          <DemoSwitcherFooter token={token} />
        </div>
      </main>
    );
  }

  const { cliente, empresa, proximaVisita, pendienteValoracion, historial, serviciosDisponibles } = data;
  const { fondo: colorActivo, texto: textoContraste } = resolverTemaMarca(empresa.colorPrimario);
  const politicaUrl = urlExternaSegura(empresa.politicaDatosUrl);
  const mostroGraciasReciente = valoracionAgradecida?.token === token;

  return (
    <main className="min-h-dvh bg-background">
      <div className="mx-auto max-w-xl space-y-5 px-4 py-5">
        <header className="rounded-2xl border p-5 shadow-card" style={{ backgroundColor: `${colorActivo}10`, borderColor: `${colorActivo}35` }}>
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/80 bg-card">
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
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{empresa.nombre}</p>
              <Badge variant="neutral" className="mt-1 bg-card/90"><ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" /><span>Portal del cliente</span></Badge>
            </div>
          </div>

          <h1 className="mt-4 text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">Hola, {cliente.nombreCompleto}</h1>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">Consulte su próxima visita, descargue su certificado y cuéntenos cómo le fue.</p>

          {empresa.telefono ? (
            <a
              href={whatsappUrl(empresa.telefono)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground shadow-xs transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle active:scale-[0.97] touch-manipulation select-none sm:w-auto"
            >
              <MessageCircle className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /><span>Escribir por WhatsApp</span>
            </a>
          ) : null}
        </header>

        <BloqueProximaVisita visita={proximaVisita} colorActivo={colorActivo} textoContraste={textoContraste} onSolicitar={() => setSolicitudOpen(true)} />

        {pendienteValoracion ? (
          <BloqueValoracionPortal
            key={`${token}:${pendienteValoracion.ordenId}`}
            token={token}
            pendiente={pendienteValoracion}
            colorPrimario={colorActivo}
            onValorada={() => setValoracionAgradecida({ token, servicioNombre: pendienteValoracion.servicioNombre })}
          />
        ) : mostroGraciasReciente ? (
          <Card>
            <CardContent className="flex items-start gap-3.5 p-5 sm:p-6">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-success-soft text-success"><CheckCircle2 className="h-5 w-5" aria-hidden="true" /></div>
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-foreground">Muchas gracias por su calificación</h2>
                <p className="text-sm text-muted-foreground">Su opinión sobre {valoracionAgradecida.servicioNombre} ya quedó registrada.</p>
              </div>
            </CardContent>
          </Card>
        ) : null}

        <section aria-labelledby="portal-historial-titulo" className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 id="portal-historial-titulo" className="text-base font-semibold tracking-[-0.01em] text-foreground sm:text-lg">Historial y certificados</h2>
            <Badge variant="neutral" className="tabular-nums">{historial.length} {historial.length === 1 ? "visita" : "visitas"}</Badge>
          </div>

          {historial.length === 0 ? (
            <EstadoVacio icon={<History className="h-5 w-5" aria-hidden="true" />} titulo="Aún no tiene visitas anteriores" descripcion="Cuando completemos su primer servicio, aquí podrá consultar sus fechas y descargar su certificado." />
          ) : (
            <div className="space-y-3">
              {historial.map((item) => (
                <Card key={item.ordenId}>
                  <CardContent className="space-y-3 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">{item.servicioNombre}</p>
                        <p className="text-xs text-muted-foreground tabular-nums">{formatFecha(item.fechaServicio)} · <span className="font-mono">#{item.ordenNumero}</span></p>
                      </div>
                      {item.valorado ? <Badge variant="success" dot>Valorado</Badge> : null}
                    </div>
                    <div className="space-y-1 text-xs text-muted-foreground">
                      <p className="flex items-start gap-1.5"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>{item.sedeDireccion} · {item.municipio}</span></p>
                      {item.tecnicoNombre ? <p className="flex items-center gap-1.5"><User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Atendido por {item.tecnicoNombre}</span></p> : null}
                    </div>
                    <div className="flex flex-col gap-2.5 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
                      <span className="text-xs text-muted-foreground">Certificado: <span className="font-mono font-medium text-foreground">{item.certificadoCodigo ?? "En trámite"}</span></span>
                      <Button type="button" variant="outline" onClick={() => setCertificadoSeleccionado(item)} className="min-h-11 w-full touch-manipulation select-none sm:w-auto">
                        <FileCheck2 className="h-4 w-4 shrink-0" aria-hidden="true" /><span>Ver certificado</span>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <BloqueReferidoPortal token={token} codigoReferido={cliente.codigoReferido} aceptaContacto={cliente.aceptaContacto} colorPrimario={colorActivo} />

        <footer className="space-y-2.5 rounded-2xl border border-border bg-card/80 p-4 text-xs leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">Protección de datos personales (Ley 1581 de 2012)</p>
          <p>{empresa.avisoTratamientoDatos ?? `${empresa.nombre} es responsable del tratamiento de sus datos personales para la prestación del servicio y gestión de sus solicitudes.`}</p>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2">
            {empresa.correoHabeasData ? (
              <a href={`mailto:${empresa.correoHabeasData}`} className="inline-flex items-center gap-1.5 font-medium text-foreground underline underline-offset-4 hover:text-primary">
                <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>{empresa.correoHabeasData}</span>
              </a>
            ) : <span />}
            {politicaUrl ? (
              <a href={politicaUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary underline underline-offset-4">
                <span>Política de tratamiento de datos</span><ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
              </a>
            ) : null}
          </div>
        </footer>

        <DemoSwitcherFooter token={token} />
      </div>

      <ModalSolicitudPortal open={solicitudOpen} token={token} sedes={cliente.sedes} servicios={serviciosDisponibles} colorPrimario={colorActivo} onClose={() => setSolicitudOpen(false)} />
      <ModalCertificadoPortal item={certificadoSeleccionado} clienteNombre={cliente.nombreCompleto} empresa={empresa} onClose={() => setCertificadoSeleccionado(null)} />
    </main>
  );
}
