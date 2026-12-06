"use client";

import { useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  actualizarReferidoSchema,
  ESTADOS_REFERIDO,
  type ActualizarReferidoInput,
  type ReferidoDto,
} from "../../contracts";
import { useActualizarReferido } from "../hooks/use-retencion";
import { mapearErrorApiRetencion } from "../lib/formato-retencion";
import { formatFecha } from "@/shared/presentation/format";
import { Select } from "@/shared/presentation/ui/select";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";
import { BadgeEstadoReferido, etiquetaEstadoReferido } from "./badge-estado-referido";
import { BadgeRecompensaReferido, ContactoWhatsAppRetencion } from "./celdas-retencion";
import { useRetencion } from "./retencion-provider";
import { Sheet } from "./sheet-retencion";
import {
  buildFieldDescribedBy,
  CheckboxField,
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "./ui-campos-retencion";
import { ActionButton, Separator, Spinner } from "./ui-primitivos-retencion";

const CAMPOS_VALIDOS = new Set(["estado", "recompensaEntregada", "notas"]);

function ContenidoGestionarReferido({
  referido,
  onClose,
}: {
  referido: ReferidoDto;
  onClose: () => void;
}) {
  const formId = useId();
  const actualizarReferido = useActualizarReferido();
  const pending = actualizarReferido.isPending;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ActualizarReferidoInput>({
    resolver: zodResolver(actualizarReferidoSchema),
    mode: "onTouched",
    defaultValues: {
      estado: referido.estado,
      recompensaEntregada: referido.recompensaEntregada,
      notas: referido.notas ?? "",
    },
  });

  async function onSubmit(values: ActualizarReferidoInput) {
    try {
      await actualizarReferido.mutateAsync({ id: referido.id, input: values });
      toast.success("Referido actualizado");
      onClose();
    } catch (error) {
      mapearErrorApiRetencion(
        error,
        CAMPOS_VALIDOS,
        setError,
        "No pudimos actualizar el referido. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <Sheet.Root open onClose={onClose} closeDisabled={pending}>
      <Sheet.Header>
        <div className="flex flex-wrap items-center gap-2">
          <BadgeEstadoReferido estado={referido.estado} />
          <BadgeRecompensaReferido entregada={referido.recompensaEntregada} />
        </div>
        <Sheet.Title>
          <span dir="auto">{referido.nombre}</span>
        </Sheet.Title>
        <Sheet.Description>
          Recomendado por <span dir="auto">{referido.referidorNombre}</span>
        </Sheet.Description>
      </Sheet.Header>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex min-h-0 flex-1 flex-col"
      >
        <Sheet.Body className="flex flex-col gap-5">
          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs font-medium text-muted-foreground">Teléfono / WhatsApp</dt>
              <dd>
                <ContactoWhatsAppRetencion nombre={referido.nombre} telefono={referido.telefono} />
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs font-medium text-muted-foreground">Código referidor</dt>
              <dd className="font-mono text-sm font-medium text-foreground">
                {referido.referidorCodigo}
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
              <dt className="text-xs font-medium text-muted-foreground">Registrado el</dt>
              <dd className="text-sm font-medium text-foreground tabular-nums">
                <time dateTime={referido.createdAt}>{formatFecha(referido.createdAt)}</time>
              </dd>
            </div>
          </dl>

          <Separator />

          <FieldGroup>
            <Field id={`${formId}-estado`} invalid={Boolean(errors.estado)} disabled={pending}>
              <FieldLabel>Estado comercial</FieldLabel>
              <Select
                id={`${formId}-estado`}
                disabled={pending}
                aria-invalid={Boolean(errors.estado)}
                aria-describedby={buildFieldDescribedBy(`${formId}-estado`, Boolean(errors.estado))}
                {...register("estado")}
              >
                {ESTADOS_REFERIDO.map((estado) => (
                  <option key={estado} value={estado}>
                    {etiquetaEstadoReferido(estado)}
                  </option>
                ))}
              </Select>
              <FieldError>{errors.estado?.message}</FieldError>
            </Field>

            <Field
              id={`${formId}-recompensa`}
              orientation="horizontal"
              invalid={Boolean(errors.recompensaEntregada)}
              disabled={pending}
              className="items-start rounded-xl border border-border bg-surface-subtle/35 p-3.5"
            >
              <FieldContent>
                <FieldLabel className="cursor-pointer">
                  Recompensa entregada al cliente referidor
                </FieldLabel>
                <FieldDescription>
                  Marca esta casilla cuando ya se haya aplicado el beneficio a{" "}
                  {referido.referidorNombre}.
                </FieldDescription>
                <FieldError>{errors.recompensaEntregada?.message}</FieldError>
              </FieldContent>
              <CheckboxField
                id={`${formId}-recompensa`}
                disabled={pending}
                aria-invalid={Boolean(errors.recompensaEntregada)}
                aria-describedby={buildFieldDescribedBy(
                  `${formId}-recompensa`,
                  Boolean(errors.recompensaEntregada),
                  true,
                )}
                {...register("recompensaEntregada")}
              />
            </Field>

            <Field id={`${formId}-notas`} invalid={Boolean(errors.notas)} disabled={pending}>
              <FieldLabel>Notas de seguimiento (opcional)</FieldLabel>
              <Textarea
                id={`${formId}-notas`}
                rows={4}
                disabled={pending}
                placeholder="Ej. Se envió cotización por WhatsApp, responde el viernes."
                aria-invalid={Boolean(errors.notas)}
                aria-describedby={buildFieldDescribedBy(
                  `${formId}-notas`,
                  Boolean(errors.notas),
                  true,
                )}
                {...register("notas")}
              />
              <FieldDescription>Hasta 2.000 caracteres para contexto comercial.</FieldDescription>
              <FieldError>{errors.notas?.message}</FieldError>
            </Field>
          </FieldGroup>
        </Sheet.Body>

        <Sheet.Footer className="sm:justify-between">
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {isDirty ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-warning">
                <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
                Tienes cambios sin guardar
              </span>
            ) : (
              "Seguimiento del programa de referidos"
            )}
          </p>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <ActionButton
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={pending}
              className="w-full sm:w-auto"
            >
              Cancelar
            </ActionButton>
            <ActionButton
              type="submit"
              size="sm"
              disabled={pending}
              className="w-full sm:w-auto"
            >
              {pending ? <Spinner data-icon="inline-start" /> : null}
              <span>{pending ? "Guardando..." : "Guardar cambios"}</span>
            </ActionButton>
          </div>
        </Sheet.Footer>
      </form>
    </Sheet.Root>
  );
}

export function GestionarReferidoSheet() {
  const {
    state: { selectedReferido },
    actions: { cerrarReferido },
  } = useRetencion();

  if (!selectedReferido) return null;

  return (
    <ContenidoGestionarReferido
      key={selectedReferido.id}
      referido={selectedReferido}
      onClose={cerrarReferido}
    />
  );
}
