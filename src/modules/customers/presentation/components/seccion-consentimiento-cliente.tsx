"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { formatFecha } from "@/shared/presentation/format";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { Label } from "@/shared/presentation/ui/label";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { describedBy, Campo } from "./campo-formulario";
import type { DatosClienteFormValues } from "./seccion-datos-cliente";

/** Tarjeta "Consentimiento y notas": se usa dentro de un FormProvider. */
export function SeccionConsentimientoCliente({
  consentimientoEn,
  compacto = false,
}: {
  consentimientoEn?: string | null;
  compacto?: boolean;
}) {
  const {
    register,
    formState: { errors },
  } = useFormContext<DatosClienteFormValues>();
  const [verNotas, setVerNotas] = useState(false);
  const mostrarNotas = !compacto || verNotas || Boolean(errors.notas);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Consentimiento y notas</CardTitle>
        <CardDescription>
          Autorización de contacto y observaciones internas del equipo.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5">
            <input
              id="cliente-acepta-contacto"
              type="checkbox"
              aria-invalid={Boolean(errors.aceptaContacto)}
              aria-describedby={describedBy(
                "cliente-acepta-contacto",
                Boolean(errors.aceptaContacto),
              )}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              {...register("aceptaContacto")}
            />
            <Label
              htmlFor="cliente-acepta-contacto"
              className="cursor-pointer text-sm leading-relaxed font-normal text-foreground"
            >
              Autoriza contacto por WhatsApp o teléfono para recordatorios de refuerzo y programa de
              referidos (Ley 1581).
            </Label>
          </div>
          {consentimientoEn ? (
            <p className="text-xs text-muted-foreground">
              Autorizado el {formatFecha(consentimientoEn)}
            </p>
          ) : null}
          {errors.aceptaContacto ? (
            <p id="cliente-acepta-contacto-error" role="alert" className="text-xs text-destructive">
              {errors.aceptaContacto.message}
            </p>
          ) : null}
        </div>

        {compacto ? (
          <div>
            <button
              type="button"
              aria-expanded={mostrarNotas}
              onClick={() => setVerNotas((prev) => !prev)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg py-1 text-xs font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {mostrarNotas ? (
                <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {mostrarNotas
                  ? "Ocultar observaciones internas"
                  : "Agregar observaciones internas (opcional)"}
              </span>
            </button>
          </div>
        ) : null}

        {mostrarNotas ? (
          <Campo
            id="cliente-notas"
            label="Observaciones internas del cliente"
            error={errors.notas?.message}
          >
            <Textarea
              id="cliente-notas"
              rows={3}
              placeholder="Preferencias de horario, restricciones de productos o comentarios generales."
              aria-invalid={Boolean(errors.notas)}
              aria-describedby={describedBy("cliente-notas", Boolean(errors.notas))}
              {...register("notas")}
            />
          </Campo>
        ) : null}
      </CardContent>
    </Card>
  );
}
