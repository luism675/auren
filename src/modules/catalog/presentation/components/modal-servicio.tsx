"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { servicioFormSchema, type ServicioFormInput } from "../../contracts";
import { useCrearServicio } from "../hooks/use-servicios";
import {
  manejarErrorApiServicio,
  valoresServicioDefault,
} from "../lib/formato-servicios";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { toast } from "@/shared/presentation/ui/toast";
import { CamposFormularioServicio } from "./campos-formulario-servicio";
import { useCatalogo } from "./catalogo-provider";
import { ActionButton, Spinner } from "./ui-primitivos-servicios";

function FormularioCrearServicio({ onClose }: { onClose: () => void }) {
  const crearServicio = useCrearServicio();
  const pending = crearServicio.isPending;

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
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <CamposFormularioServicio
        idPrefijo="srv-create"
        register={register}
        control={control}
        errors={errors}
        disabled={pending}
      />

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <ActionButton
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={pending}
          className="w-full sm:w-auto"
        >
          Cancelar
        </ActionButton>
        <ActionButton type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? <Spinner data-icon="inline-start" /> : null}
          <span>{pending ? "Guardando..." : "Crear servicio"}</span>
        </ActionButton>
      </div>
    </form>
  );
}

export function ModalCrearServicio() {
  const {
    state: { crearAbierto },
    actions: { cerrarCrear },
  } = useCatalogo();

  return (
    <Dialog
      open={crearAbierto}
      onClose={cerrarCrear}
      title="Crear servicio"
      description="Registra un nuevo servicio en el catálogo operativo."
    >
      {crearAbierto ? <FormularioCrearServicio onClose={cerrarCrear} /> : null}
    </Dialog>
  );
}
