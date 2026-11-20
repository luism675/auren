"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Copy, Gift, ShieldAlert, UserPlus } from "lucide-react";
import {
  recomendarPersonaPortalSchema,
  type RecomendarPersonaPortalInput,
} from "../../contracts";
import { useRecomendarPersonaPortal } from "../hooks/use-portal";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { toast } from "@/shared/presentation/ui/toast";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const COLOR_DEFAULT = "#0F3D2E";
const CAMPOS_REFERIDO = new Set<string>(["nombre", "telefono"]);

function resolverColor(color: string | undefined): string {
  const limpio = (color ?? "").trim();
  return HEX_COLOR_REGEX.test(limpio) ? limpio : COLOR_DEFAULT;
}

function esColorClaro(hex: string): boolean {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.62;
}

export interface BloqueReferidoPortalProps {
  token: string;
  codigoReferido: string;
  aceptaContacto: boolean;
  colorPrimario?: string;
}

export function BloqueReferidoPortal({
  token,
  codigoReferido,
  aceptaContacto,
  colorPrimario,
}: BloqueReferidoPortalProps) {
  const [copiado, setCopiado] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recomendarPersona = useRecomendarPersonaPortal(token);

  const colorActivo = resolverColor(colorPrimario);
  const textoContraste = esColorClaro(colorActivo) ? "#111A16" : "#FFFFFF";

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<RecomendarPersonaPortalInput>({
    resolver: zodResolver(recomendarPersonaPortalSchema),
    mode: "onTouched",
    defaultValues: {
      nombre: "",
      telefono: "",
    },
  });

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  async function handleCopiarCodigo() {
    try {
      await navigator.clipboard.writeText(codigoReferido);
      setCopiado(true);
      toast.success("Código copiado al portapapeles");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiado(false), 2500);
    } catch {
      toast.error("No pudimos copiar el código. Puede seleccionarlo manualmente.");
    }
  }

  async function onSubmit(values: RecomendarPersonaPortalInput) {
    try {
      const res = await recomendarPersona.mutateAsync(values);
      toast.success(res.mensaje || "Recomendación registrada correctamente");
      reset();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path && CAMPOS_REFERIDO.has(detail.path)) {
            setError(detail.path as FieldPath<RecomendarPersonaPortalInput>, {
              message: detail.message,
            });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos enviar su recomendación. Revise su conexión e intente nuevamente.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Gift className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <CardTitle>Recomiende nuestro servicio</CardTitle>
        </div>
        <CardDescription>
          Comparta su código personal o recomiende a un conocido que necesite atención.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <p className="text-xs text-muted-foreground">Su código de referido</p>
            <p className="font-mono text-base font-semibold tracking-wide text-foreground">
              {codigoReferido}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleCopiarCodigo()}
            className="min-h-11 w-full shrink-0 touch-manipulation select-none sm:w-auto"
          >
            {copiado ? (
              <>
                <Check className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                <span>Código copiado</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Copiar código</span>
              </>
            )}
          </Button>
        </div>

        {!aceptaContacto ? (
          <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-subtle/40 p-4">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <div className="space-y-1 text-sm leading-relaxed text-muted-foreground">
              <p className="font-medium text-foreground">
                Autorización de tratamiento de datos requerida
              </p>
              <p>
                De acuerdo con la Ley 1581 de 2012, para registrar los datos de una persona
                recomendada necesitamos contar primero con su autorización de contacto. Si desea
                habilitar esta opción, comuníquese con la empresa.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Recomiende a un conocido y nuestro equipo se comunicará con él de forma cordial.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="referido-nombre">Nombre completo</Label>
                <Input
                  id="referido-nombre"
                  className="min-h-11 text-base sm:text-sm"
                  placeholder="Ej. Laura Martínez"
                  aria-invalid={Boolean(errors.nombre)}
                  aria-describedby={errors.nombre ? "referido-nombre-error" : undefined}
                  {...register("nombre")}
                />
                {errors.nombre ? (
                  <p id="referido-nombre-error" role="alert" className="text-xs text-destructive">
                    {errors.nombre.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="referido-telefono">Teléfono o WhatsApp</Label>
                <Input
                  id="referido-telefono"
                  type="tel"
                  inputMode="tel"
                  className="min-h-11 text-base sm:text-sm tabular-nums"
                  placeholder="Ej. 300 412 8890"
                  aria-invalid={Boolean(errors.telefono)}
                  aria-describedby={errors.telefono ? "referido-telefono-error" : undefined}
                  {...register("telefono")}
                />
                {errors.telefono ? (
                  <p id="referido-telefono-error" role="alert" className="text-xs text-destructive">
                    {errors.telefono.message}
                  </p>
                ) : null}
              </div>
            </div>

            <Button
              type="submit"
              disabled={recomendarPersona.isPending}
              className="min-h-11 w-full touch-manipulation select-none sm:w-auto"
              style={{ backgroundColor: colorActivo, color: textoContraste }}
            >
              <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {recomendarPersona.isPending ? "Guardando..." : "Recomendar a un conocido"}
              </span>
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
