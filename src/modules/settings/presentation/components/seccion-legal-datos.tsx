"use client";

import { Controller, type Control, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { Info, ShieldCheck } from "lucide-react";
import type { ActualizarConfiguracionInput } from "../../contracts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Textarea } from "@/shared/presentation/ui/textarea";

export interface SeccionLegalDatosProps {
  baseId: string;
  register: UseFormRegister<ActualizarConfiguracionInput>;
  control: Control<ActualizarConfiguracionInput>;
  errors: FieldErrors<ActualizarConfiguracionInput>;
}

function describedBy(id: string, hasError: boolean): string {
  return hasError ? `${id}-hint ${id}-error` : `${id}-hint`;
}

function parseDiasVigencia(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  return digits ? Number.parseInt(digits, 10) || 0 : 0;
}

export function SeccionLegalDatos({
  baseId,
  register,
  control,
  errors,
}: SeccionLegalDatosProps) {
  const certId = `${baseId}-texto-certificado`;
  const diasId = `${baseId}-dias`;
  const urlId = `${baseId}-politica-url`;
  const habeasId = `${baseId}-correo-habeas`;
  const avisoId = `${baseId}-aviso-datos`;

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Certificados y portal del cliente</CardTitle>
          <CardDescription>
            Define el texto que acompaña tus certificados y la vigencia de los enlaces enviados.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-subtle/50 p-3 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <p>
              El texto técnico, sanitario y de garantía de los certificados es redactado y emitido
              bajo responsabilidad exclusiva de la empresa titular de esta instalación.
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={certId}>Texto legal del certificado</Label>
            <Textarea
              id={certId}
              rows={4}
              placeholder="Redacta aquí la leyenda sanitaria, garantía o observaciones legales propias de tu empresa..."
              aria-invalid={Boolean(errors.textoCertificado)}
              aria-describedby={describedBy(certId, Boolean(errors.textoCertificado))}
              {...register("textoCertificado")}
            />
            <p id={`${certId}-hint`} className="text-xs text-muted-foreground">
              Se muestra en el pie de página de cada certificado emitido en PDF.
            </p>
            {errors.textoCertificado?.message ? (
              <p id={`${certId}-error`} role="alert" className="text-xs text-destructive">
                {errors.textoCertificado.message}
              </p>
            ) : null}
          </div>

          <Controller
            name="diasVigenciaPortal"
            control={control}
            render={({ field }) => (
              <div className="space-y-1.5">
                <Label htmlFor={diasId}>Vigencia del enlace del portal (días)</Label>
                <Input
                  id={diasId}
                  type="number"
                  min={1}
                  max={365}
                  step={1}
                  inputMode="numeric"
                  className="max-w-40 tabular-nums"
                  aria-invalid={Boolean(errors.diasVigenciaPortal)}
                  aria-describedby={describedBy(diasId, Boolean(errors.diasVigenciaPortal))}
                  name={field.name}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  value={field.value > 0 ? String(field.value) : ""}
                  onChange={(e) => field.onChange(parseDiasVigencia(e.target.value))}
                />
                <p id={`${diasId}-hint`} className="text-xs text-muted-foreground">
                  Cantidad de días durante los cuales el enlace permanece activo (1 a 365 días).
                </p>
                {errors.diasVigenciaPortal?.message ? (
                  <p id={`${diasId}-error`} role="alert" className="text-xs text-destructive">
                    {errors.diasVigenciaPortal.message}
                  </p>
                ) : null}
              </div>
            )}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Tratamiento de datos personales (Ley 1581)</CardTitle>
          <CardDescription>
            Configura los canales de privacidad y Hábeas Data que se informan al cliente final.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-subtle/50 p-3 text-xs leading-relaxed text-muted-foreground">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <p>
              Tu empresa actúa como Responsable del Tratamiento de los datos personales de tus
              clientes. Estos datos se mostrarán en el portal del cliente y al registrar su
              autorización de contacto.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={urlId}>Enlace a la política de tratamiento de datos</Label>
              <Input
                id={urlId}
                type="url"
                placeholder="https://tuempresa.com/politica-datos"
                aria-invalid={Boolean(errors.politicaDatosUrl)}
                aria-describedby={describedBy(urlId, Boolean(errors.politicaDatosUrl))}
                {...register("politicaDatosUrl")}
              />
              <p id={`${urlId}-hint`} className="text-xs text-muted-foreground">
                URL pública de tu política de privacidad para consultar desde el portal.
              </p>
              {errors.politicaDatosUrl?.message ? (
                <p id={`${urlId}-error`} role="alert" className="text-xs text-destructive">
                  {errors.politicaDatosUrl.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={habeasId}>Correo para solicitudes de Hábeas Data</Label>
              <Input
                id={habeasId}
                type="email"
                inputMode="email"
                placeholder="Ej. datos@tuempresa.com"
                aria-invalid={Boolean(errors.correoHabeasData)}
                aria-describedby={describedBy(habeasId, Boolean(errors.correoHabeasData))}
                {...register("correoHabeasData")}
              />
              <p id={`${habeasId}-hint`} className="text-xs text-muted-foreground">
                Canal donde tus clientes pueden consultar, rectificar o suprimir sus datos.
              </p>
              {errors.correoHabeasData?.message ? (
                <p id={`${habeasId}-error`} role="alert" className="text-xs text-destructive">
                  {errors.correoHabeasData.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={avisoId}>Aviso de privacidad visible en el portal</Label>
            <Textarea
              id={avisoId}
              rows={3}
              placeholder="Ej. Esta empresa trata sus datos personales únicamente para la gestión del servicio y recordatorios autorizados..."
              aria-invalid={Boolean(errors.avisoTratamientoDatos)}
              aria-describedby={describedBy(avisoId, Boolean(errors.avisoTratamientoDatos))}
              {...register("avisoTratamientoDatos")}
            />
            <p id={`${avisoId}-hint`} className="text-xs text-muted-foreground">
              Resumen corto mostrado al pie del portal del cliente junto al canal de Hábeas Data.
            </p>
            {errors.avisoTratamientoDatos?.message ? (
              <p id={`${avisoId}-error`} role="alert" className="text-xs text-destructive">
                {errors.avisoTratamientoDatos.message}
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
