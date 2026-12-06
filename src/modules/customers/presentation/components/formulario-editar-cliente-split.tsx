"use client";

import { useState } from "react";
import { FormProvider, useFieldArray, useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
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
import { SeccionConsentimientoCliente } from "./seccion-consentimiento-cliente";
import { SeccionDatosCliente } from "./seccion-datos-cliente";
import { TarjetaSede } from "./tarjeta-sede";
import { aValoresFormulario, sedeNueva } from "./valores-ficha-cliente";

interface FormularioEditarClienteSplitProps {
  cliente: ClienteResumenDto;
  onCancelar: () => void;
  onGuardado: () => void;
}

export function FormularioEditarClienteSplit({
  cliente,
  onCancelar,
  onGuardado,
}: FormularioEditarClienteSplitProps) {
  const actualizar = useActualizarCliente(cliente.id);
  const { data: clientesData } = useClientes({});
  const [sedesAbiertas, setSedesAbiertas] = useState<Record<string, boolean>>({});

  const methods = useForm<ActualizarClienteInput>({
    resolver: zodResolver(actualizarClienteSchema),
    mode: "onTouched",
    defaultValues: aValoresFormulario(cliente),
  });
  const {
    handleSubmit,
    control,
    setError,
    formState: { errors, isDirty },
  } = methods;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "sedes",
    keyName: "fieldKey",
  });

  const telefonoDigitos = normalizarTelefono(useWatch({ control, name: "telefono" }) ?? "");
  const telefonoDuplicado =
    telefonoDigitos.length >= 7 &&
    (clientesData?.items ?? []).some(
      (c) => c.id !== cliente.id && normalizarTelefono(c.telefono) === telefonoDigitos,
    );
  const errorSedes = errors.sedes?.root?.message ?? errors.sedes?.message;

  function toggleSede(fieldKey: string, defaultOpen: boolean) {
    setSedesAbiertas((prev) => ({
      ...prev,
      [fieldKey]: !(prev[fieldKey] ?? defaultOpen),
    }));
  }

  async function onSubmit(values: ActualizarClienteInput) {
    try {
      await actualizar.mutateAsync(values);
      toast.success("Cliente actualizado correctamente");
      onGuardado();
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
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="table-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-5 py-4">
          <SeccionDatosCliente telefonoDuplicado={telefonoDuplicado} />

          <Card className="shadow-none">
            <CardHeader>
              <CardTitle className="text-base">Sedes ({fields.length})</CardTitle>
              <CardDescription>
                Direcciones donde se presta el servicio. Las sedes guardadas se desactivan, no se
                eliminan.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {fields.map((field, index) => {
                const esNueva = !field.id;
                const defaultOpen = esNueva || index === 0;
                const abierta = sedesAbiertas[field.fieldKey] ?? defaultOpen;
                return (
                  <TarjetaSede
                    key={field.fieldKey}
                    index={index}
                    esNueva={esNueva}
                    editando
                    abierta={abierta}
                    onToggle={() => toggleSede(field.fieldKey, defaultOpen)}
                    onQuitar={() => remove(index)}
                  />
                );
              })}

              {errorSedes ? (
                <p role="alert" className="text-xs text-destructive">
                  {errorSedes}
                </p>
              ) : null}

              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append(sedeNueva(fields.length + 1))}
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                  <span>Agregar sede</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <SeccionConsentimientoCliente consentimientoEn={cliente.consentimientoEn} />
        </div>

        <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-card px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {isDirty ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-warning">
                <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
                Tienes cambios sin guardar
              </span>
            ) : (
              "Editando ficha y sedes del cliente"
            )}
          </p>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCancelar}
              disabled={actualizar.isPending}
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={actualizar.isPending}
              className="w-full sm:w-auto"
            >
              {actualizar.isPending ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
