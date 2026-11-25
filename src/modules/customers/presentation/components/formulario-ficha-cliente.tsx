"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormProvider, useFieldArray, useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Archive, Pencil, Plus } from "lucide-react";
import {
  actualizarClienteSchema,
  type ActualizarClienteInput,
  type ClienteResumenDto,
} from "../../contracts";
import { useActualizarCliente, useClientes } from "../hooks/use-clientes";
import { ApiError } from "@/shared/presentation/api-client";
import { normalizarTelefono } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { toast } from "@/shared/presentation/ui/toast";
import { ModalArchivarCliente } from "./modal-archivar-cliente";
import { SeccionConsentimientoCliente } from "./seccion-consentimiento-cliente";
import { SeccionDatosCliente } from "./seccion-datos-cliente";
import { TarjetaSede } from "./tarjeta-sede";
import { aValoresFormulario, sedeNueva } from "./valores-ficha-cliente";

function BarraAcciones({
  editando,
  guardando,
  onEditar,
  onCancelar,
  onArchivar,
}: {
  editando: boolean;
  guardando: boolean;
  onEditar: () => void;
  onCancelar: () => void;
  onArchivar?: () => void;
}) {
  if (!editando) {
    return (
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
        {onArchivar ? (
          <Button
            key="archivar"
            type="button"
            variant="outline"
            onClick={onArchivar}
            className="w-full text-destructive hover:bg-destructive-soft/40 hover:text-destructive sm:w-auto"
          >
            <Archive className="h-4 w-4" aria-hidden="true" />
            <span>Archivar cliente</span>
          </Button>
        ) : null}
        <Button
          key="editar"
          type="button"
          onClick={(e) => {
            e.preventDefault();
            onEditar();
          }}
          className="w-full sm:w-auto"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          <span>Editar cliente</span>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
      <Button
        key="cancelar"
        type="button"
        variant="outline"
        onClick={onCancelar}
        disabled={guardando}
        className="w-full sm:w-auto"
      >
        Cancelar
      </Button>
      <Button key="guardar" type="submit" disabled={guardando} className="w-full sm:w-auto">
        {guardando ? "Guardando..." : "Guardar cambios"}
      </Button>
    </div>
  );
}

/** Ficha del cliente: lectura por defecto y edición completa (datos y varias sedes) bajo demanda. */
export function FormularioFichaCliente({ cliente }: { cliente: ClienteResumenDto }) {
  const router = useRouter();
  const [editando, setEditando] = useState(false);
  const [confirmarArchivo, setConfirmarArchivo] = useState(false);
  const actualizar = useActualizarCliente(cliente.id);
  const { data: clientesData } = useClientes({});

  const methods = useForm<ActualizarClienteInput>({
    resolver: zodResolver(actualizarClienteSchema),
    mode: "onTouched",
    defaultValues: aValoresFormulario(cliente),
  });
  const {
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors },
  } = methods;
  const { fields, append, remove } = useFieldArray({ control, name: "sedes", keyName: "fieldKey" });

  const telefonoDigitos = normalizarTelefono(useWatch({ control, name: "telefono" }) ?? "");
  const telefonoDuplicado =
    telefonoDigitos.length >= 7 &&
    (clientesData?.items ?? []).some(
      (c) => c.id !== cliente.id && normalizarTelefono(c.telefono) === telefonoDigitos,
    );
  const errorSedes = errors.sedes?.root?.message ?? errors.sedes?.message;

  function cancelar() {
    reset(aValoresFormulario(cliente));
    setEditando(false);
  }

  async function onSubmit(values: ActualizarClienteInput) {
    if (!editando) return;
    try {
      const guardado = await actualizar.mutateAsync(values);
      toast.success("Cliente actualizado correctamente");
      reset(aValoresFormulario(guardado));
      setEditando(false);
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path) {
            setError(detail.path as FieldPath<ActualizarClienteInput>, { message: detail.message });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos guardar el cliente. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        <BarraAcciones
          editando={editando}
          guardando={actualizar.isPending}
          onEditar={() => setEditando(true)}
          onCancelar={cancelar}
          onArchivar={() => setConfirmarArchivo(true)}
        />

        <fieldset disabled={!editando || actualizar.isPending} className="min-w-0 space-y-6">
          <SeccionDatosCliente telefonoDuplicado={telefonoDuplicado} />

          <Card>
            <CardHeader>
              <CardTitle>Sedes ({fields.length})</CardTitle>
              <CardDescription>
                Direcciones donde se presta el servicio. Las sedes guardadas se desactivan, no se
                eliminan.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <TarjetaSede
                  key={field.fieldKey}
                  index={index}
                  esNueva={!field.id}
                  editando={editando}
                  onQuitar={() => remove(index)}
                />
              ))}
              {errorSedes ? (
                <p role="alert" className="text-xs text-destructive">
                  {errorSedes}
                </p>
              ) : null}
              {editando ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => append(sedeNueva(fields.length + 1))}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Agregar sede</span>
                </Button>
              ) : null}
            </CardContent>
          </Card>

          <SeccionConsentimientoCliente consentimientoEn={cliente.consentimientoEn} />
        </fieldset>

        {editando ? (
          <BarraAcciones
            editando
            guardando={actualizar.isPending}
            onEditar={() => setEditando(true)}
            onCancelar={cancelar}
          />
        ) : null}
      </form>

      <ModalArchivarCliente
        cliente={confirmarArchivo ? cliente : null}
        onClose={() => setConfirmarArchivo(false)}
        onArchivado={() => router.push("/clientes")}
      />
    </FormProvider>
  );
}
