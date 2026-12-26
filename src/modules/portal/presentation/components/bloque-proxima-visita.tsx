"use client";

import { Calendar, CalendarCheck, CalendarClock, MapPin, Plus } from "lucide-react";
import type { PortalProximaVisitaDto, PortalSedeDto, PortalServicioDisponibleDto } from "../../contracts";
import { useSolicitarServicioPortal } from "../hooks/use-portal";
import { bogotaDayKey } from "@/shared/domain/bogota-date";
import { formatFecha, formatFechaHora } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { toast } from "@/shared/presentation/ui/toast";

type SolicitudInicial = { sedeId: string; servicioId: string };

function resolverTextos(visita: PortalProximaVisitaDto | null): { titulo: string; descripcion: string } {
  if (!visita) return { titulo: "Su próxima visita", descripcion: "Aún no tiene una visita programada." };
  if (visita.refuerzo) {
    return {
      titulo: "Le recomendamos una próxima visita",
      descripcion: "Todavía no está agendada. Usted decide si desea tomarla.",
    };
  }
  if (visita.porConfirmar) {
    return {
      titulo: "Su visita está por confirmar",
      descripcion: "La fecha aún no es definitiva. Nuestro equipo la confirmará con usted.",
    };
  }
  return { titulo: "Su próxima visita", descripcion: "Detalles de la visita programada para su inmueble." };
}

export interface BloqueProximaVisitaProps {
  token: string;
  visita: PortalProximaVisitaDto | null;
  sedes: PortalSedeDto[];
  servicios: PortalServicioDisponibleDto[];
  colorActivo: string;
  textoContraste: string;
  /** Abre el formulario; con valores iniciales cuando se pide otra fecha para lo recomendado. */
  onSolicitar: (inicial: SolicitudInicial | null) => void;
}

export function BloqueProximaVisita({ token, visita, sedes, servicios, colorActivo, textoContraste, onSolicitar }: BloqueProximaVisitaProps) {
  const solicitar = useSolicitarServicioPortal(token);
  const { titulo, descripcion } = resolverTextos(visita);
  const refuerzo = visita?.refuerzo ?? null;
  const estiloMarca = { backgroundColor: colorActivo, color: textoContraste };

  const diaRecomendado = refuerzo && visita?.fechaProgramada ? bogotaDayKey(new Date(visita.fechaProgramada)) : null;
  const fechaVigente = diaRecomendado !== null && diaRecomendado >= bogotaDayKey(new Date());
  const puedeAceptar =
    refuerzo !== null &&
    fechaVigente &&
    sedes.some((s) => s.id === refuerzo.sedeId) &&
    servicios.some((s) => s.id === refuerzo.servicioId);

  async function aceptar() {
    if (!refuerzo || !diaRecomendado) return;
    try {
      const res = await solicitar.mutateAsync({
        sedeId: refuerzo.sedeId,
        servicioId: refuerzo.servicioId,
        fechaPreferida: diaRecomendado,
        notas: "Aceptó la fecha recomendada",
      });
      toast.success(res.mensaje);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "No pudimos registrar su solicitud. Intente de nuevo.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-2">
          <CardTitle>{titulo}</CardTitle>
          {visita ? <Badge variant={refuerzo ? "reprogrammed" : visita.porConfirmar ? "warning" : "info"} dot>{visita.estadoLabel}</Badge> : null}
        </div>
        <CardDescription>{descripcion}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {visita ? (
          <div className="space-y-2.5 rounded-xl border border-border bg-surface-subtle/50 p-4">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-semibold text-foreground">{visita.servicioNombre}</p>
              {refuerzo ? null : <span className="shrink-0 font-mono text-xs text-muted-foreground">#{visita.ordenNumero}</span>}
            </div>
            <div className="space-y-1.5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2 text-foreground">
                <Calendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="tabular-nums">
                  {!visita.fechaProgramada
                    ? "Fecha por definir"
                    : refuerzo
                      ? `Fecha recomendada: ${formatFecha(visita.fechaProgramada)}`
                      : visita.porConfirmar
                        ? `Fecha propuesta: ${formatFecha(visita.fechaProgramada)}`
                        : formatFechaHora(visita.fechaProgramada)}
                </span>
              </p>
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /><span>{visita.sedeDireccion} · {visita.municipio}</span></p>
            </div>
          </div>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-surface-subtle/35 px-4 py-3 text-sm leading-relaxed text-muted-foreground">
            Cuando necesite un nuevo servicio o refuerzo preventivo, puede solicitarlo aquí y nuestro equipo confirmará el horario con usted.
          </p>
        )}

        {refuerzo ? (
          <div className="space-y-2.5">
            <p className="text-sm font-medium text-foreground">
              {puedeAceptar ? "¿Desea tomar esta visita?" : fechaVigente ? "¿Desea agendar una visita?" : "La fecha recomendada ya pasó. ¿Desea agendar la visita?"}
            </p>
            {puedeAceptar ? (
              <Button type="button" onClick={() => void aceptar()} disabled={solicitar.isPending} className="min-h-12 w-full touch-manipulation select-none text-sm font-medium" style={estiloMarca}>
                <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{solicitar.isPending ? "Enviando..." : "Sí, tomar esta fecha"}</span>
              </Button>
            ) : null}
            <Button type="button" variant={puedeAceptar ? "outline" : "primary"} onClick={() => onSolicitar({ sedeId: refuerzo.sedeId, servicioId: refuerzo.servicioId })} disabled={solicitar.isPending} className="min-h-12 w-full touch-manipulation select-none text-sm font-medium" style={puedeAceptar ? undefined : estiloMarca}>
              <CalendarClock className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{puedeAceptar ? "Pedir otra fecha" : "Elegir una fecha"}</span>
            </Button>
            <Button type="button" variant="ghost" onClick={() => onSolicitar(null)} disabled={solicitar.isPending} className="min-h-12 w-full touch-manipulation select-none text-sm font-medium">
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" /><span>Solicitar otro servicio</span>
            </Button>
          </div>
        ) : (
          <Button type="button" onClick={() => onSolicitar(null)} className="min-h-12 w-full touch-manipulation select-none text-sm font-medium" style={estiloMarca}>
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" /><span>Solicitar nuevo servicio</span>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
