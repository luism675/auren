"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  servicioFormSchema,
  type ServicioDto,
  type ServicioFormInput,
} from "../../contracts";
import { useActualizarServicio } from "../hooks/use-servicios";
import {
  manejarErrorApiServicio,
  valoresServicioDefault,
} from "../lib/formato-servicios";
import { toast } from "@/shared/presentation/ui/toast";
import { CamposFormularioServicio } from "./campos-formulario-servicio";
import { Sheet } from "./sheet-servicio";
import { ActionButton, Spinner } from "./ui-primitivos-servicios";

interface FormularioEditarServicioProps {
  servicio: ServicioDto;
  onCancelar: () => void;
  onGuardado: () => void;
  onPendingChange?: (pending: boolean) => void;
}

export function FormularioEditarServicio({
  servicio,
  onCancelar,
  onGuardado,
  onPendingChange,
}: FormularioEditarServicioProps) {
  const actualizarServicio = useActualizarServicio();
  const pending = actualizarServicio.isPending;

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ServicioFormInput>({
    resolver: zodResolver(servicioFormSchema),
    mode: "onTouched",
    defaultValues: valoresServicioDefault(servicio),
  });

  async function onSubmit(values: ServicioFormInput) {
    onPendingChange?.(true);
    try {
      await actualizarServicio.mutateAsync({ id: servicio.id, input: values });
      toast.success("Servicio actualizado correctamente");
      onGuardado();
    } catch (error) {
      manejarErrorApiServicio(error, setError);
    } finally {
      onPendingChange?.(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <Sheet.Body>
        <CamposFormularioServicio
          idPrefijo={`srv-edit-${servicio.id}`}
          register={register}
          control={control}
          errors={errors}
          disabled={pending}
        />
      </Sheet.Body>

      <Sheet.Footer className="sm:justify-between">
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {isDirty ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-warning">
              <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
              Tienes cambios sin guardar
            </span>
          ) : (
            "Editando configuración del servicio"
          )}
        </p>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancelar}
            disabled={pending}
            className="w-full sm:w-auto"
          >
            Cancelar
          </ActionButton>
          <ActionButton type="submit" size="sm" disabled={pending} className="w-full sm:w-auto">
            {pending ? <Spinner data-icon="inline-start" /> : null}
            <span>{pending ? "Guardando..." : "Guardar cambios"}</span>
          </ActionButton>
        </div>
      </Sheet.Footer>
    </form>
  );
}
