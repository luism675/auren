"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  servicioFormSchema,
  type ServicioDto,
  type ServicioFormInput,
} from "../../contracts";
import { useActualizarServicio } from "../hooks/use-servicios";
import { Button } from "@/shared/presentation/ui/button";
import { toast } from "@/shared/presentation/ui/toast";
import {
  CamposFormularioServicio,
  manejarErrorApiServicio,
  valoresServicioDefault,
} from "./campos-formulario-servicio";

interface FormularioEditarServicioProps {
  servicio: ServicioDto;
  onCancelar: () => void;
  onGuardado: () => void;
}

export function FormularioEditarServicio({
  servicio,
  onCancelar,
  onGuardado,
}: FormularioEditarServicioProps) {
  const actualizarServicio = useActualizarServicio();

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
    try {
      await actualizarServicio.mutateAsync({ id: servicio.id, input: values });
      toast.success("Servicio actualizado correctamente");
      onGuardado();
    } catch (error) {
      manejarErrorApiServicio(error, setError);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="table-scroll min-h-0 flex-1 overflow-auto px-5 py-4">
        <CamposFormularioServicio
          idPrefijo={`srv-edit-${servicio.id}`}
          register={register}
          control={control}
          errors={errors}
        />
      </div>

      <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-card px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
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
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancelar}
            disabled={actualizarServicio.isPending}
            className="w-full sm:w-auto"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={actualizarServicio.isPending}
            className="w-full sm:w-auto"
          >
            {actualizarServicio.isPending ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </div>
    </form>
  );
}
