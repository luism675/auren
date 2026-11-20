"use client";

import { useState } from "react";
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Star, ThumbsUp } from "lucide-react";
import {
  valorarServicioPortalSchema,
  type PortalPendienteValoracionDto,
  type ValorarServicioPortalInput,
} from "../../contracts";
import { useValorarServicioPortal } from "../hooks/use-portal";
import { ApiError } from "@/shared/presentation/api-client";
import { formatFecha } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Label } from "@/shared/presentation/ui/label";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const COLOR_DEFAULT = "#0F3D2E";
const ESTRELLAS = [1, 2, 3, 4, 5] as const;
const ETIQUETAS_PUNTAJE: Record<number, string> = {
  1: "Muy deficiente",
  2: "Por mejorar",
  3: "Aceptable",
  4: "Muy bueno",
  5: "Excelente",
};
const CAMPOS_VALORACION = new Set<string>(["ordenId", "conforme", "puntaje", "comentario"]);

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

export interface BloqueValoracionPortalProps {
  token: string;
  pendiente: PortalPendienteValoracionDto;
  colorPrimario: string;
  onValorada?: () => void;
}

export function BloqueValoracionPortal({
  token,
  pendiente,
  colorPrimario,
  onValorada,
}: BloqueValoracionPortalProps) {
  const [enviado, setEnviado] = useState(false);
  const [fueConforme, setFueConforme] = useState(true);
  const valorarServicio = useValorarServicioPortal(token);
  const colorActivo = resolverColor(colorPrimario);
  const textoContraste = esColorClaro(colorActivo) ? "#111A16" : "#FFFFFF";

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ValorarServicioPortalInput>({
    resolver: zodResolver(valorarServicioPortalSchema),
    mode: "onTouched",
    defaultValues: { ordenId: pendiente.ordenId, conforme: true, puntaje: 5, comentario: "" },
  });

  const conformeActual = useWatch({ control, name: "conforme" });
  const puntajeActual = useWatch({ control, name: "puntaje" });

  async function onSubmit(values: ValorarServicioPortalInput) {
    try {
      const res = await valorarServicio.mutateAsync(values);
      toast.success(res.mensaje || "Gracias por compartir su opinión");
      setFueConforme(values.conforme);
      setEnviado(true);
      onValorada?.();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path && CAMPOS_VALORACION.has(detail.path)) {
            setError(detail.path as FieldPath<ValorarServicioPortalInput>, { message: detail.message });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos enviar su calificación. Revise su conexión e intente nuevamente.");
    }
  }

  if (enviado) {
    return (
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold tracking-[-0.01em] text-foreground sm:text-lg">
                Muchas gracias por su calificación
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {fueConforme
                  ? `Nos alegra saber que quedó satisfecho con su servicio de ${pendiente.servicioNombre}.`
                  : `Recibimos su reporte sobre el servicio de ${pendiente.servicioNombre}. Nuestro equipo se comunicará pronto con usted para ayudarle.`}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>¿Cómo le fue en su último servicio?</CardTitle>
        <CardDescription>
          {pendiente.servicioNombre} · {formatFecha(pendiente.fechaServicio)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div className="space-y-2">
            <Label>¿Quedó conforme con el resultado?</Label>
            <Controller
              name="conforme"
              control={control}
              render={({ field }) => (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed={field.value === true}
                    onClick={() => field.onChange(true)}
                    className={cn(
                      "flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium touch-manipulation select-none",
                      "transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      field.value === true
                        ? "border-success bg-success-soft text-foreground shadow-xs"
                        : "border-input bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                    )}
                  >
                    <ThumbsUp className={cn("h-4 w-4 shrink-0", field.value === true ? "text-success" : "text-muted-foreground")} aria-hidden="true" />
                    <span>Todo excelente</span>
                  </button>

                  <button
                    type="button"
                    aria-pressed={field.value === false}
                    onClick={() => field.onChange(false)}
                    className={cn(
                      "flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium touch-manipulation select-none",
                      "transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      field.value === false
                        ? "border-warning bg-warning-soft text-foreground shadow-xs"
                        : "border-input bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                    )}
                  >
                    <AlertCircle className={cn("h-4 w-4 shrink-0", field.value === false ? "text-warning" : "text-muted-foreground")} aria-hidden="true" />
                    <span>Tuve un inconveniente</span>
                  </button>
                </div>
              )}
            />
            {errors.conforme ? <p role="alert" className="text-xs text-destructive">{errors.conforme.message}</p> : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>Calificación del servicio</Label>
              <span className="text-xs font-medium text-muted-foreground tabular-nums">
                {puntajeActual} de 5 · {ETIQUETAS_PUNTAJE[puntajeActual] ?? ""}
              </span>
            </div>
            <Controller
              name="puntaje"
              control={control}
              render={({ field }) => (
                <div className="flex items-center justify-between gap-2" role="group" aria-label="Calificación de 1 a 5 estrellas">
                  {ESTRELLAS.map((estrella) => {
                    const activa = estrella <= field.value;
                    return (
                      <button
                        key={estrella}
                        type="button"
                        aria-label={`${estrella} ${estrella === 1 ? "estrella" : "estrellas"}`}
                        aria-pressed={field.value === estrella}
                        onClick={() => field.onChange(estrella)}
                        className={cn(
                          "flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border touch-manipulation select-none",
                          "transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                          "active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          activa ? "border-warning/40 bg-warning-soft/70 text-warning" : "border-input bg-card text-muted-foreground hover:bg-surface-subtle",
                        )}
                      >
                        <Star className="h-5 w-5" fill={activa ? "currentColor" : "none"} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              )}
            />
            {errors.puntaje ? <p role="alert" className="text-xs text-destructive">{errors.puntaje.message}</p> : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="valoracion-comentario">Cuéntenos algún detalle o comentario (opcional)</Label>
            <Textarea
              id="valoracion-comentario"
              rows={3}
              className="text-base sm:text-sm"
              placeholder={
                conformeActual === false
                  ? "Cuéntenos qué ocurrió para atender su caso cuanto antes..."
                  : "¿Qué destacó de la visita o qué podemos mejorar?"
              }
              aria-invalid={Boolean(errors.comentario)}
              aria-describedby={errors.comentario ? "valoracion-comentario-error" : undefined}
              {...register("comentario")}
            />
            {errors.comentario ? (
              <p id="valoracion-comentario-error" role="alert" className="text-xs text-destructive">
                {errors.comentario.message}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            disabled={valorarServicio.isPending}
            className="min-h-12 w-full touch-manipulation select-none text-sm font-medium"
            style={{ backgroundColor: colorActivo, color: textoContraste }}
          >
            {valorarServicio.isPending ? "Guardando..." : "Enviar calificación"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
