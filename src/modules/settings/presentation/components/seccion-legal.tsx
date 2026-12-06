"use client";

import { Controller } from "react-hook-form";
import { ShieldCheck } from "lucide-react";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { cn } from "@/shared/presentation/ui/utils";
import { Input } from "@/shared/presentation/ui/input";
import { useConfiguracionForm } from "./configuracion-provider";
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
  Separator,
} from "./ui-primitivos";

const MAX_TEXTO_LARGO = 2500;
const DIAS_FORMATTER = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

function parseDiasVigencia(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  return digits ? Number.parseInt(digits, 10) || 0 : 0;
}

export function SeccionLegal() {
  const {
    state: { valores, errors },
    meta: { baseId, register, control },
  } = useConfiguracionForm();

  const diasId = `${baseId}-dias`;
  const urlId = `${baseId}-politica-url`;
  const habeasId = `${baseId}-correo-habeas`;
  const avisoId = `${baseId}-aviso-datos`;

  const avisoLen = valores.avisoTratamientoDatos.length;

  return (
    <FieldSet>
      <FieldLegend className="sr-only">Portal del cliente y Ley 1581</FieldLegend>
      <FieldGroup className="gap-5">
        <Controller
          name="diasVigenciaPortal"
          control={control}
          render={({ field }) => (
            <Field id={diasId} invalid={Boolean(errors.diasVigenciaPortal)}>
              <FieldLabel>Vigencia del enlace del portal</FieldLabel>
              <InputGroup className="max-w-44">
                <InputGroupInput
                  id={diasId}
                  type="number"
                  min={1}
                  max={365}
                  step={1}
                  inputMode="numeric"
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  value={field.value > 0 ? String(field.value) : ""}
                  onChange={(e) => field.onChange(parseDiasVigencia(e.target.value))}
                  aria-invalid={Boolean(errors.diasVigenciaPortal)}
                  aria-describedby={
                    errors.diasVigenciaPortal ? `${diasId}-hint ${diasId}-error` : `${diasId}-hint`
                  }
                  className="tabular-nums"
                />
                <InputGroupAddon>
                  <InputGroupText>{field.value === 1 ? "día" : "días"}</InputGroupText>
                </InputGroupAddon>
              </InputGroup>
              <FieldDescription>
                Días que el enlace único permanece activo para el cliente (1 a 365 días).
              </FieldDescription>
              <FieldError>{errors.diasVigenciaPortal?.message}</FieldError>
            </Field>
          )}
        />

        <Separator />

        <Alert>
          <ShieldCheck aria-hidden="true" />
          <AlertTitle>Tratamiento de datos personales (Ley 1581)</AlertTitle>
          <AlertDescription>
            Tu empresa actúa como Responsable del Tratamiento de los datos de tus clientes. Estos
            canales se publican al pie del portal del cliente.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id={urlId} invalid={Boolean(errors.politicaDatosUrl)}>
            <FieldLabel>Enlace a la política de datos</FieldLabel>
            <Input
              id={urlId}
              type="url"
              placeholder="https://tuempresa.com/politica-datos"
              aria-invalid={Boolean(errors.politicaDatosUrl)}
              aria-describedby={
                errors.politicaDatosUrl ? `${urlId}-hint ${urlId}-error` : `${urlId}-hint`
              }
              className="text-base sm:text-sm"
              {...register("politicaDatosUrl")}
            />
            <FieldDescription>URL pública de tu política de privacidad.</FieldDescription>
            <FieldError>{errors.politicaDatosUrl?.message}</FieldError>
          </Field>

          <Field id={habeasId} invalid={Boolean(errors.correoHabeasData)}>
            <FieldLabel>Correo de Hábeas Data</FieldLabel>
            <Input
              id={habeasId}
              type="email"
              inputMode="email"
              placeholder="Ej. datos@tuempresa.com"
              aria-invalid={Boolean(errors.correoHabeasData)}
              aria-describedby={
                errors.correoHabeasData ? `${habeasId}-hint ${habeasId}-error` : `${habeasId}-hint`
              }
              className="text-base sm:text-sm"
              {...register("correoHabeasData")}
            />
            <FieldDescription>Canal para consultas, rectificación o supresión.</FieldDescription>
            <FieldError>{errors.correoHabeasData?.message}</FieldError>
          </Field>
        </div>

        <Field id={avisoId} invalid={Boolean(errors.avisoTratamientoDatos)}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <FieldLabel>Aviso de privacidad en el portal</FieldLabel>
            <span
              className={cn(
                "text-xs tabular-nums",
                avisoLen > MAX_TEXTO_LARGO
                  ? "font-medium text-destructive"
                  : "text-muted-foreground",
              )}
            >
              {DIAS_FORMATTER.format(avisoLen)} / {DIAS_FORMATTER.format(MAX_TEXTO_LARGO)}
            </span>
          </div>
          <Textarea
            id={avisoId}
            rows={3}
            dir="auto"
            placeholder="Ej. Esta empresa trata sus datos personales únicamente para la gestión del servicio y recordatorios autorizados..."
            aria-invalid={Boolean(errors.avisoTratamientoDatos)}
            aria-describedby={
              errors.avisoTratamientoDatos ? `${avisoId}-hint ${avisoId}-error` : `${avisoId}-hint`
            }
            className="text-base sm:text-sm"
            {...register("avisoTratamientoDatos")}
          />
          <FieldDescription>
            Resumen visible al pie del portal junto al canal de Hábeas Data.
          </FieldDescription>
          <FieldError>{errors.avisoTratamientoDatos?.message}</FieldError>
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}
