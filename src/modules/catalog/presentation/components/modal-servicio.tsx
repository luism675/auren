"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { servicioFormSchema, type ServicioFormInput } from "../../contracts";
import { useCrearServicio } from "../hooks/use-servicios";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { toast } from "@/shared/presentation/ui/toast";
import {
  CamposFormularioServicio,
  manejarErrorApiServicio,
  valoresServicioDefault,
} from "./campos-formulario-servicio";

function FormularioCrearServicio({ onClose }: { onClose: () => void }) {
  const crearServicio = useCrearServicio();

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ServicioFormInput>({
    resolver: zodResolver(servicioFormSchema),
    mode: "onTouched",
    defaultValues: valoresServicioDefault(),
  });

  async function onSubmit(values: ServicioFormInput) {
    try {
      await crearServicio.mutateAsync(values);
      toast.success("Servicio creado correctamente");
      onClose();
    } catch (error) {
      manejarErrorApiServicio(error, setError);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <CamposFormularioServicio
        idPrefijo="srv-create"
        register={register}
        control={control}
        errors={errors}
      />
      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={crearServicio.isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={crearServicio.isPending}>
          {crearServicio.isPending ? "Guardando..." : "Crear servicio"}
        </Button>
      </div>
    </form>
  );
}

export function ModalCrearServicio({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Crear servicio"
      description="Registra un nuevo servicio en el catálogo operativo."
    >
      {open ? <FormularioCrearServicio onClose={onClose} /> : null}
    </Dialog>
  );
}
