"use client";

import { useId, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImageIcon, Plus, X } from "lucide-react";
import { useForm } from "react-hook-form";
import {
  subirFacturaSchema,
  TIPOS_IMAGEN_FACTURA,
  type MovimientoCajaDto,
  type SubirFacturaInput,
} from "../../contracts";
import type { ImagenFactura } from "../api-client";
import { useSubirFacturaFoto } from "../hooks/use-cobros";
export { FacturaFotoExistente } from "./galeria-comprobantes-factura";
import { mapearErrorApiCobros } from "../lib/formato-contabilidad";
import { toast } from "@/shared/presentation/ui/toast";
import {
  buildFieldDescribedBy,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "./ui-campos-contabilidad";
import { ActionButton, Spinner } from "./ui-primitivos-contabilidad";

const CAMPOS_FACTURA_FOTO = new Set(["facturaRuta", "facturas"]);

const MAX_BYTES = 2 * 1024 * 1024;
const MAX_IMAGENES_POR_ENVIO = 10;
const TIPOS_PERMITIDOS: readonly string[] = TIPOS_IMAGEN_FACTURA;

interface ImagenPendiente extends ImagenFactura {
  id: string;
  nombre: string;
}

function archivoADataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function FormularioSubirFacturaFoto({
  movimiento,
  onPendingChange,
  onSuccess,
}: {
  movimiento: MovimientoCajaDto;
  onPendingChange?: (pending: boolean) => void;
  onSuccess: () => void;
}) {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendientes, setPendientes] = useState<ImagenPendiente[]>([]);
  const subirFactura = useSubirFacturaFoto();
  const pending = subirFactura.isPending;

  const {
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors },
  } = useForm<SubirFacturaInput>({
    resolver: zodResolver(subirFacturaSchema),
    mode: "onTouched",
    defaultValues: { facturas: [] },
  });

  async function manejarArchivos(files: FileList | null) {
    if (!files || files.length === 0) return;

    const nuevas: ImagenPendiente[] = [];
    for (const file of Array.from(files)) {
      if (!TIPOS_PERMITIDOS.includes(file.type)) {
        toast.error(`${file.name}: solo se permiten imágenes PNG, JPEG, JPG o WebP`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        toast.error(`${file.name}: excede el tamaño máximo permitido (2 MB)`);
        continue;
      }
      const dataUrl = await archivoADataUrl(file);
      nuevas.push({
        id: globalThis.crypto.randomUUID(),
        nombre: file.name,
        archivo: file,
        dataUrl,
      });
    }

    if (nuevas.length === 0) return;

    const combinadas = [...pendientes, ...nuevas].slice(0, MAX_IMAGENES_POR_ENVIO);
    if (pendientes.length + nuevas.length > MAX_IMAGENES_POR_ENVIO) {
      toast.error(`Máximo ${MAX_IMAGENES_POR_ENVIO} imágenes por envío`);
    }

    setPendientes(combinadas);
    setValue(
      "facturas",
      combinadas.map((item) => item.dataUrl),
      { shouldValidate: true },
    );
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function quitarPendiente(id: string) {
    const restantes = pendientes.filter((item) => item.id !== id);
    setPendientes(restantes);
    setValue(
      "facturas",
      restantes.map((item) => item.dataUrl),
      { shouldValidate: true },
    );
  }

  async function onSubmit() {
    if (pendientes.length === 0) {
      toast.error("Selecciona al menos una imagen de comprobante o factura");
      return;
    }

    onPendingChange?.(true);
    try {
      await subirFactura.mutateAsync({
        id: movimiento.cobroId ?? movimiento.id,
        imagenes: pendientes,
      });
      reset({ facturas: [] });
      setPendientes([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast.success(
        pendientes.length === 1
          ? "Comprobante subido correctamente"
          : `${pendientes.length} comprobantes subidos correctamente`,
      );
      onSuccess();
    } catch (error) {
      mapearErrorApiCobros(
        error,
        CAMPOS_FACTURA_FOTO,
        setError,
        "No pudimos subir las imágenes. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      onPendingChange?.(false);
    }
  }

  const mensajeError = errors.facturas?.message ?? errors.facturaRuta?.message;

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(onSubmit)(e);
      }}
      noValidate
      className="flex flex-col gap-3"
    >
      <Field id={inputId} invalid={Boolean(mensajeError)} disabled={pending}>
        <FieldLabel>Comprobantes o facturas (imágenes)</FieldLabel>

        <div className="flex flex-col gap-3">
          <label
            className={`
              flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4
              transition-colors cursor-pointer
              ${pending ? "opacity-50 cursor-not-allowed" : "hover:border-primary hover:bg-primary/5"}
              ${pendientes.length > 0 ? "border-primary bg-primary/5" : ""}
            `}
            htmlFor={inputId}
          >
            <input
              ref={fileInputRef}
              id={inputId}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/jpg,image/webp"
              className="sr-only"
              disabled={pending}
              onChange={(e) => {
                void manejarArchivos(e.target.files);
              }}
              aria-describedby={buildFieldDescribedBy(
                inputId,
                Boolean(mensajeError),
                true,
              )}
            />

            {pendientes.length > 0 ? (
              <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Plus className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Agregar más imágenes ({pendientes.length} listas)</span>
              </div>
            ) : (
              <>
                <ImageIcon
                  data-icon="inline"
                  className="h-8 w-8 text-muted-foreground/50"
                  aria-hidden="true"
                />
                <div className="text-center">
                  <p className="font-medium text-sm text-foreground">
                    Selecciona una o varias fotos de transferencia o factura
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Máximo 2 MB por imagen · PNG, JPG, WebP
                  </p>
                </div>
              </>
            )}
          </label>

          {pendientes.length > 0 ? (
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {pendientes.map((item) => (
                <div
                  key={item.id}
                  className="group relative aspect-square overflow-hidden rounded-md border bg-muted/30"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- Las URLs data: en base64 no pueden optimizarse estáticamente con next/image */}
                  <img
                    src={item.dataUrl}
                    alt={item.nombre}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => quitarPendiente(item.id)}
                    aria-label={`Quitar ${item.nombre}`}
                    className="absolute right-1 top-1 rounded-full bg-background/90 p-1 text-foreground shadow-sm hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}

          <ActionButton
            type="submit"
            variant="primary"
            disabled={pending || pendientes.length === 0}
            className="w-full"
          >
            {pending ? <Spinner data-icon="inline-start" /> : null}
            <span>
              {pending
                ? "Subiendo..."
                : pendientes.length > 1
                  ? `Subir ${pendientes.length} comprobantes`
                  : "Subir comprobante"}
            </span>
          </ActionButton>

          {movimiento.estadoCaja === "PAGADO" ? (
            <FieldDescription>
              El valor y el método de un cobro en caja no se modifican; aquí puedes adjuntar comprobantes.
            </FieldDescription>
          ) : null}
          <FieldError>{mensajeError}</FieldError>
        </div>
      </Field>
    </form>
  );
}
