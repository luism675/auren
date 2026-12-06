"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm, useWatch } from "react-hook-form";
import { ApiError } from "@/shared/presentation/api-client";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";
import {
  actualizarOrdenSchema,
  type ActualizarOrdenInput,
  type OrdenListaDto,
} from "../../contracts";
import { useActualizarOrden, useTecnicosActivos } from "../hooks/use-ordenes";
import { isoToBogotaInput } from "../lib/fecha-input";
import { SeccionPagoEdicionCita } from "./seccion-pago-edicion-cita";
import { SheetBody, SheetFooter } from "./sheet-cita";
import { ActionButton } from "./ui-primitivos-citas";

const CAMPOS_EDITABLES: ReadonlySet<string> = new Set([
  "tecnicoId",
  "fechaProgramada",
  "valorCotizado",
  "descuentoValor",
  "cuponCodigo",
  "metodoPagoAcordado",
  "estadoPago",
  "valorPagado",
  "observaciones",
]);

export interface FormularioEditarCitaProps {
  orden: OrdenListaDto;
  onCancel: () => void;
  onSuccess: () => void;
}

export function FormularioEditarCita({
  orden,
  onCancel,
  onSuccess,
}: FormularioEditarCitaProps) {
  const actualizar = useActualizarOrden();
  const tecnicosQuery = useTecnicosActivos();
  const tecnicos = tecnicosQuery.data ?? [];

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ActualizarOrdenInput>({
    resolver: zodResolver(actualizarOrdenSchema),
    mode: "onTouched",
    defaultValues: {
      tecnicoId: orden.tecnico?.id ?? "",
      fechaProgramada: isoToBogotaInput(orden.fechaProgramada),
      valorCotizado: orden.valorCotizado,
      descuentoValor: orden.descuentoValor,
      cuponCodigo: orden.cuponCodigo ?? "",
      metodoPagoAcordado: orden.metodoPagoAcordado,
      estadoPago: orden.estadoPago,
      valorPagado: orden.valorPagado,
      observaciones: orden.observaciones ?? "",
    },
  });

  const tecnicoCtrl = useController({ name: "tecnicoId", control });
  const [valorCotizado, descuentoValor, estadoPago, valorPagado] = useWatch({
    control,
    name: ["valorCotizado", "descuentoValor", "estadoPago", "valorPagado"],
  });

  const tecnicoActualNoEnLista =
    orden.tecnico && !tecnicos.some((t) => t.id === orden.tecnico?.id)
      ? orden.tecnico
      : null;

  const requiereFecha = orden.estado === "CONFIRMADA" || orden.estado === "REPROGRAMADA";

  async function onSubmit(values: ActualizarOrdenInput) {
    if (actualizar.isPending) return;
    try {
      await actualizar.mutateAsync({ id: orden.id, input: values });
      toast.success("Cita actualizada");
      onSuccess();
    } catch (err) {
      if (err instanceof ApiError) {
        for (const d of err.details ?? []) {
          if (CAMPOS_EDITABLES.has(d.path)) {
            setError(d.path as keyof ActualizarOrdenInput, {
              type: "server",
              message: d.message,
            });
          }
        }
        toast.error(err.message);
        return;
      }
      toast.error("No pudimos guardar los cambios. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
      <SheetBody className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="edit-tecnicoId">Técnico asignado</Label>
            {tecnicosQuery.isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select
                id="edit-tecnicoId"
                {...tecnicoCtrl.field}
                aria-invalid={Boolean(errors.tecnicoId)}
              >
                <option value="">Sin asignar</option>
                {tecnicoActualNoEnLista ? (
                  <option value={tecnicoActualNoEnLista.id}>
                    {tecnicoActualNoEnLista.nombre}
                  </option>
                ) : null}
                {tecnicos.map((t) => (
                  <option key={t.id} value={t.id}>
                    {`${t.nombre} ${t.apellido}`.trim()}
                  </option>
                ))}
              </Select>
            )}
            {errors.tecnicoId?.message ? (
              <p className="text-xs text-destructive">{errors.tecnicoId.message}</p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-fechaProgramada">Fecha y hora</Label>
            <Input
              id="edit-fechaProgramada"
              type="datetime-local"
              aria-invalid={Boolean(errors.fechaProgramada)}
              {...register("fechaProgramada")}
            />
            {requiereFecha ? (
              <p className="text-xs text-muted-foreground">
                Requerida mientras la cita esté confirmada o reprogramada.
              </p>
            ) : null}
            {errors.fechaProgramada?.message ? (
              <p className="text-xs text-destructive">{errors.fechaProgramada.message}</p>
            ) : null}
          </div>
        </div>

        <SeccionPagoEdicionCita
          control={control}
          register={register}
          setValue={setValue}
          errors={errors}
          valorCotizado={valorCotizado}
          descuentoValor={descuentoValor}
          estadoPago={estadoPago}
          valorPagado={valorPagado}
        />

        <div className="space-y-1.5">
          <Label htmlFor="edit-observaciones">Observaciones</Label>
          <Textarea
            id="edit-observaciones"
            rows={3}
            maxLength={2000}
            placeholder="Instrucciones para el técnico o novedades del cliente..."
            aria-invalid={Boolean(errors.observaciones)}
            {...register("observaciones")}
          />
          {errors.observaciones?.message ? (
            <p className="text-xs text-destructive">{errors.observaciones.message}</p>
          ) : null}
        </div>
      </SheetBody>

      <SheetFooter>
        <ActionButton
          type="button"
          variant="ghost"
          size="sm"
          disabled={actualizar.isPending}
          onClick={onCancel}
        >
          Cancelar
        </ActionButton>
        <ActionButton
          type="submit"
          variant="primary"
          size="sm"
          disabled={actualizar.isPending}
        >
          {actualizar.isPending ? "Guardando..." : "Guardar cambios"}
        </ActionButton>
      </SheetFooter>
    </form>
  );
}
