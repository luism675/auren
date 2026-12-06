"use client";

import { useState } from "react";
import { Controller } from "react-hook-form";
import { AlertTriangle, Check, ImageIcon, ImageOff, RotateCcw, Trash2, Upload } from "lucide-react";
import { COLORES_PRESET } from "../../contracts";
import { COLOR_DEFAULT, HEX_COLOR_REGEX, calcularContrasteMarca } from "../lib/marca-utils";
import { useConfiguracionForm } from "./configuracion-provider";
import {
  ActionButton,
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
  Separator,
  Spinner,
} from "./ui-primitivos";
import { ToggleGroup, ToggleGroupItem } from "./ui-tabs";
import { Badge } from "@/shared/presentation/ui/badge";
import { cn } from "@/shared/presentation/ui/utils";

function LogoImagen({ logoRuta, nombre }: { logoRuta: string; nombre: string }) {
  const [fallo, setFallo] = useState(false);

  if (fallo) {
    return (
      <div className="flex flex-col items-center justify-center gap-0.5 text-destructive">
        <ImageOff className="size-5" aria-hidden="true" />
        <span className="text-[10px] font-medium">Error</span>
      </div>
    );
  }

  return (
    /* eslint-disable-next-line @next/next/no-img-element -- Las URLs data: en base64 no pueden optimizarse estáticamente con next/image */
    <img
      src={logoRuta}
      alt={`Logotipo de ${nombre}`}
      onError={() => setFallo(true)}
      className="size-full object-contain p-1.5"
    />
  );
}

export function SeccionMarca() {
  const {
    state: { configuracion, errors, isUploadingLogo, logoError, contrasteMarca },
    actions: { uploadLogoFile, removeLogo, setColorPrimario, restoreDefaultColor, triggerFileInput },
    meta: { baseId, control, fileInputRef },
  } = useConfiguracionForm();

  const logoTriggerId = `${baseId}-logo-trigger`;
  const colorId = `${baseId}-color`;

  return (
    <FieldSet>
      <FieldLegend className="sr-only">Marca visual y logotipo</FieldLegend>
      <FieldGroup className="gap-5">
        <Field id={logoTriggerId} invalid={Boolean(logoError)}>
          <FieldLabel>Logotipo de la empresa</FieldLabel>
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-subtle/40 p-4 sm:flex-row sm:items-center">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card">
              {configuracion.logoRuta ? (
                <LogoImagen
                  key={configuracion.logoRuta}
                  logoRuta={configuracion.logoRuta}
                  nombre={configuracion.nombre}
                />
              ) : (
                <ImageIcon className="size-6 text-muted-foreground" aria-hidden="true" />
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                onChange={(e) => {
                  void uploadLogoFile(e);
                }}
                tabIndex={-1}
                className="hidden"
              />
              <div className="flex flex-wrap items-center gap-2">
                <ActionButton
                  id={logoTriggerId}
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploadingLogo}
                  onClick={triggerFileInput}
                >
                  {isUploadingLogo ? (
                    <Spinner data-icon="inline-start" />
                  ) : (
                    <Upload data-icon="inline-start" aria-hidden="true" />
                  )}
                  <span>
                    {isUploadingLogo
                      ? "Actualizando..."
                      : configuracion.logoRuta
                        ? "Cambiar logotipo"
                        : "Subir logotipo"}
                  </span>
                </ActionButton>

                {configuracion.logoRuta ? (
                  <ActionButton
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isUploadingLogo}
                    onClick={() => {
                      void removeLogo();
                    }}
                    className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                  >
                    <Trash2 data-icon="inline-start" aria-hidden="true" />
                    <span>Quitar logotipo</span>
                  </ActionButton>
                ) : null}
              </div>
              <FieldDescription>
                Formatos PNG, JPG, WebP o SVG con fondo limpio. Máximo 2 MB.
              </FieldDescription>
              <FieldError>{logoError}</FieldError>
            </div>
          </div>
        </Field>

        <Separator />

        <Controller
          name="colorPrimario"
          control={control}
          render={({ field }) => {
            const valorUpper = field.value.trim().toUpperCase();
            const pickerHex = HEX_COLOR_REGEX.test(valorUpper) ? valorUpper : COLOR_DEFAULT;
            const ratioTexto = contrasteMarca.ratio.toFixed(1);
            const ratioBlancoTexto = contrasteMarca.ratioSobreBlanco.toFixed(1);
            const requiereAdvertencia =
              !contrasteMarca.cumpleAA || !contrasteMarca.legibleSobreFondoClaro;

            return (
              <Field id={colorId} invalid={Boolean(errors.colorPrimario)}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <FieldLabel>Color primario institucional</FieldLabel>
                  <Badge
                    variant={requiereAdvertencia ? "warning" : "success"}
                    dot
                    className="tabular-nums"
                  >
                    {!contrasteMarca.cumpleAA
                      ? `Contraste bajo · ${ratioTexto}:1`
                      : !contrasteMarca.legibleSobreFondoClaro
                        ? `Muy claro en blanco · ${ratioBlancoTexto}:1`
                        : `Contraste AA · ${ratioTexto}:1`}
                  </Badge>
                </div>

                <div className="flex flex-col gap-3">
                  <ToggleGroup
                    value={valorUpper}
                    onValueChange={(hex) => {
                      setColorPrimario(hex);
                      field.onBlur();
                    }}
                    label="Paletas sugeridas"
                    className="w-full"
                  >
                    {COLORES_PRESET.map((preset) => {
                      const activo = valorUpper === preset.hex.toUpperCase();
                      const contrastePreset = calcularContrasteMarca(preset.hex);
                      return (
                        <ToggleGroupItem
                          key={preset.hex}
                          value={preset.hex.toUpperCase()}
                          title={`${preset.nombre} (${preset.hex})`}
                        >
                          <span
                            className="flex size-4 shrink-0 items-center justify-center rounded-full border border-black/15"
                            style={{ backgroundColor: preset.hex, color: contrastePreset.texto }}
                            aria-hidden="true"
                          >
                            {activo ? <Check className="size-2.5" /> : null}
                          </span>
                          <span>{preset.nombre}</span>
                        </ToggleGroupItem>
                      );
                    })}
                  </ToggleGroup>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      type="color"
                      aria-label="Selector visual de color primario"
                      value={pickerHex}
                      onChange={(e) => {
                        setColorPrimario(e.target.value);
                        field.onBlur();
                      }}
                      className="size-10 shrink-0 cursor-pointer rounded-xl border border-input bg-card p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />

                    <InputGroup className="w-36 shrink-0">
                      <InputGroupAddon align="inline-start">
                        <span
                          className="size-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: pickerHex }}
                          aria-hidden="true"
                        />
                      </InputGroupAddon>
                      <InputGroupInput
                        id={colorId}
                        placeholder="#0F3D2E"
                        maxLength={7}
                        name={field.name}
                        ref={field.ref}
                        value={field.value}
                        onBlur={field.onBlur}
                        onChange={(e) => field.onChange(e.target.value)}
                        aria-invalid={Boolean(errors.colorPrimario)}
                        aria-describedby={
                          errors.colorPrimario
                            ? `${colorId}-hint ${colorId}-error`
                            : `${colorId}-hint`
                        }
                        className={cn("px-2 font-mono uppercase tabular-nums")}
                      />
                    </InputGroup>

                    <ActionButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        restoreDefaultColor();
                        field.onBlur();
                      }}
                    >
                      <RotateCcw data-icon="inline-start" aria-hidden="true" />
                      <span>Restaurar #0F3D2E</span>
                    </ActionButton>
                  </div>
                </div>

                <FieldDescription>
                  Se aplica a los acentos del panel y a los botones del portal del cliente.
                </FieldDescription>
                <FieldError>{errors.colorPrimario?.message}</FieldError>

                {!contrasteMarca.cumpleAA || !contrasteMarca.legibleSobreFondoClaro ? (
                  <Alert variant="warning" className="mt-1">
                    <AlertTriangle aria-hidden="true" />
                    <AlertTitle>
                      {!contrasteMarca.legibleSobreFondoClaro
                        ? "Tono muy claro sobre fondo blanco"
                        : "Contraste ajustado en botones"}
                    </AlertTitle>
                    <AlertDescription>
                      {!contrasteMarca.legibleSobreFondoClaro
                        ? `Los botones usarán tinta oscura (${contrasteMarca.texto}), pero los íconos y enlaces de este tono sobre tarjetas blancas tendrán bajo contraste (${ratioBlancoTexto}:1).`
                        : "Este tono intermedio queda por debajo de WCAG AA (4.5:1) para texto de botones."}
                    </AlertDescription>
                  </Alert>
                ) : null}
              </Field>
            );
          }}
        />
      </FieldGroup>
    </FieldSet>
  );
}
