"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useController, useForm, useWatch } from "react-hook-form";
import type { ServicioDto } from "@/modules/catalog/contracts";
import type { ClienteResumenDto } from "@/modules/customers/contracts";
import type { TecnicoResumenDto } from "@/modules/identity/contracts";
import { ApiError } from "@/shared/presentation/api-client";
import { formatFechaHora, formatRangoM2 } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";
import {
  crearOrdenSchema,
  ESTADOS_INICIALES_ORDEN,
  type CrearOrdenInput,
} from "../../contracts";
import { useCrearOrden, useServiciosActivos, useTecnicosActivos } from "../hooks/use-ordenes";
import { usePrecargaRefuerzo } from "../hooks/use-precarga-refuerzo";
import { etiquetaEstadoOrden } from "./badge-estado-orden";
import { BannerRefuerzoCita } from "./banner-refuerzo-cita";
import { ResumenCitaCard } from "./resumen-cita-card";
import { CampoCita, SeccionClienteSedeCita } from "./seccion-cliente-sede-cita";
import { SeccionPagoCita } from "./seccion-pago-cita";

const CAMPOS_ORDEN: ReadonlySet<string> = new Set([
  "clienteId", "sedeId", "servicioId", "tecnicoId", "estadoInicial",
  "fechaProgramada", "valorCotizado", "descuentoValor", "cuponCodigo",
  "metodoPagoAcordado", "estadoPago", "valorPagado", "observaciones",
]);

const nombreCliente = (c: ClienteResumenDto) =>
  c.tipo === "PERSONA" ? `${c.nombre} ${c.apellido ?? ""}`.trim() : c.nombre;
const nombreTecnico = (t: TecnicoResumenDto) => `${t.nombre} ${t.apellido}`.trim();
const resumenFecha = (raw: string) => {
  const limpia = raw.trim();
  return limpia ? formatFechaHora(limpia.length === 16 ? `${limpia}:00-05:00` : limpia) : "Por programar";
};

function servicioHintTexto(s: ServicioDto | null): string | null {
  if (!s?.frecuenciaRefuerzoDias) return null;
  return `Refuerzo sugerido cada ${s.frecuenciaRefuerzoDias} días.`;
}

export function FormularioCita({ refuerzoDeId = null }: { refuerzoDeId?: string | null }) {
  const router = useRouter();
  const crearOrden = useCrearOrden();
  const serviciosQuery = useServiciosActivos();
  const tecnicosQuery = useTecnicosActivos();
  const [clienteSeleccionado, setClienteSeleccionado] = useState<ClienteResumenDto | null>(null);

  const {
    register, control, handleSubmit, setValue, setError, clearErrors, formState: { errors },
  } = useForm<CrearOrdenInput>({
    resolver: zodResolver(crearOrdenSchema),
    mode: "onTouched",
    defaultValues: {
      clienteId: "", sedeId: "", servicioId: "", tecnicoId: "",
      estadoInicial: "POR_CONFIRMAR", fechaProgramada: "", valorCotizado: null,
      descuentoValor: 0, cuponCodigo: "", metodoPagoAcordado: null,
      estadoPago: "PENDIENTE", valorPagado: 0, observaciones: "", ordenOrigenId: null,
    },
  });

  const precarga = usePrecargaRefuerzo({
    refuerzoDeId,
    servicios: serviciosQuery.data,
    tecnicos: tecnicosQuery.data,
    setValue,
    setClienteSeleccionado,
  });

  const [
    clienteId, sedeId, servicioId, tecnicoId, estadoInicial, fechaProgramada,
    valorCotizado, descuentoValor, cuponCodigo, metodoPagoAcordado, estadoPago, valorPagado,
    ordenOrigenId,
  ] = useWatch({
    control,
    name: [
      "clienteId", "sedeId", "servicioId", "tecnicoId", "estadoInicial", "fechaProgramada",
      "valorCotizado", "descuentoValor", "cuponCodigo", "metodoPagoAcordado", "estadoPago", "valorPagado",
      "ordenOrigenId",
    ],
  });
  const sedeCtrl = useController({ name: "sedeId", control });
  const servicioCtrl = useController({ name: "servicioId", control });
  const tecnicoCtrl = useController({ name: "tecnicoId", control });

  const sedesActivas = clienteSeleccionado?.sedes.filter((s) => s.activa) ?? [];
  const sedeSeleccionada = sedesActivas.find((s) => s.id === sedeId) ?? null;
  const servicios = serviciosQuery.data ?? [];
  const servicioSeleccionado = servicios.find((s) => s.id === servicioId) ?? null;
  const tecnicos = tecnicosQuery.data ?? [];
  const tecnicoSeleccionado = tecnicos.find((t) => t.id === tecnicoId) ?? null;

  function handleClienteChange(cliente: ClienteResumenDto | null) {
    setValue("ordenOrigenId", null);
    setClienteSeleccionado(cliente);
    setValue("clienteId", cliente?.id ?? "", { shouldValidate: true, shouldTouch: true });
    const primeraSede = cliente?.sedes.filter((s) => s.activa)[0];
    if (cliente) {
      setValue("sedeId", primeraSede ? primeraSede.id : "", { shouldValidate: true });
      return;
    }
    setValue("sedeId", "", { shouldValidate: false });
    clearErrors("sedeId");
  }

  async function onSubmit(values: CrearOrdenInput) {
    if (crearOrden.isPending) return;
    try {
      await crearOrden.mutateAsync(values);
      toast.success("Cita creada correctamente");
      router.push("/citas");
    } catch (err) {
      if (err instanceof ApiError) {
        for (const d of err.details ?? []) {
          if (CAMPOS_ORDEN.has(d.path)) {
            setError(d.path as keyof CrearOrdenInput, { type: "server", message: d.message });
          }
        }
        toast.error(err.message);
        return;
      }
      toast.error("No pudimos guardar la cita. Revisa tu conexión e intenta de nuevo.");
    }
  }

  const filasResumen = [
    { label: "Cliente", valor: clienteSeleccionado ? nombreCliente(clienteSeleccionado) : "Por seleccionar" },
    { label: "Sede", valor: sedeSeleccionada ? `${sedeSeleccionada.nombre ?? sedeSeleccionada.direccion} · ${sedeSeleccionada.municipio}` : "Por seleccionar" },
    { label: "Servicio", valor: servicioSeleccionado ? servicioSeleccionado.nombre : "Por seleccionar" },
    { label: "Fecha y hora", valor: resumenFecha(fechaProgramada), tabular: true },
    { label: "Técnico", valor: tecnicoSeleccionado ? nombreTecnico(tecnicoSeleccionado) : "Sin asignar" },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <BannerRefuerzoCita
        activo={precarga.activo}
        cargando={precarga.cargando}
        error={precarga.error}
        ordenOrigen={precarga.ordenOrigen}
        vinculada={Boolean(ordenOrigenId)}
      />
      <div className="min-w-0 space-y-6">
        <SeccionClienteSedeCita
          clienteId={clienteId}
          clienteSeleccionado={clienteSeleccionado}
          sedesActivas={sedesActivas}
          sedeSeleccionada={sedeSeleccionada}
          sedeCtrl={sedeCtrl}
          errors={errors}
          onClienteChange={handleClienteChange}
        />

        <Card>
          <CardHeader>
            <CardTitle>Servicio y programación</CardTitle>
            <CardDescription>Define el tratamiento, el estado inicial, la fecha y el técnico.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <CampoCita id="servicioId" label="Servicio" hint={servicioHintTexto(servicioSeleccionado)} error={errors.servicioId?.message}>
              {serviciosQuery.isLoading ? <Skeleton className="h-10 w-full" /> : serviciosQuery.isError ? (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-destructive-soft px-3.5 py-2.5 text-xs text-destructive">
                  <span>No pudimos cargar los servicios disponibles.</span>
                  <Button type="button" variant="outline" size="sm" onClick={() => void serviciosQuery.refetch()}>Reintentar</Button>
                </div>
              ) : (
                <Select id="servicioId" {...servicioCtrl.field} aria-invalid={Boolean(errors.servicioId)} onChange={(e) => servicioCtrl.field.onChange(e.target.value)}>
                  <option value="">Selecciona un servicio</option>
                  {servicios.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre}{s.precioMinM2 !== null || s.precioMaxM2 !== null ? ` (${formatRangoM2(s.precioMinM2, s.precioMaxM2)})` : ""}
                    </option>
                  ))}
                </Select>
              )}
            </CampoCita>

            <div className="space-y-1.5">
              <Label id="estado-inicial-label">Estado de la cita</Label>
              <div role="group" aria-labelledby="estado-inicial-label" className="inline-flex w-full rounded-xl border border-border bg-surface-subtle p-1 sm:w-auto">
                {ESTADOS_INICIALES_ORDEN.map((opcion) => {
                  const activo = estadoInicial === opcion;
                  return (
                    <button
                      key={opcion}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => setValue("estadoInicial", opcion, { shouldValidate: true })}
                      className={cn(
                        "flex-1 cursor-pointer rounded-lg px-4 py-1.5 text-xs font-medium sm:flex-initial transition-[background-color,color,box-shadow] duration-150",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        activo ? "bg-segmento text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {etiquetaEstadoOrden(opcion)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <CampoCita
                id="fechaProgramada"
                label="Fecha y hora"
                hint={estadoInicial === "CONFIRMADA" ? "Requerida para confirmar la visita en agenda." : "Opcional; puedes dejar una fecha tentativa mientras se confirma."}
                error={errors.fechaProgramada?.message}
              >
                <Input id="fechaProgramada" type="datetime-local" className="min-w-0" aria-invalid={Boolean(errors.fechaProgramada)} {...register("fechaProgramada")} />
              </CampoCita>

              <CampoCita id="tecnicoId" label="Técnico asignado" error={errors.tecnicoId?.message}>
                {tecnicosQuery.isLoading ? <Skeleton className="h-10 w-full" /> : (
                  <Select id="tecnicoId" {...tecnicoCtrl.field} aria-invalid={Boolean(errors.tecnicoId)}>
                    <option value="">Sin asignar por ahora</option>
                    {tecnicos.map((t) => <option key={t.id} value={t.id}>{nombreTecnico(t)}</option>)}
                  </Select>
                )}
              </CampoCita>
            </div>

            <CampoCita id="observaciones" label="Observaciones" error={errors.observaciones?.message}>
              <Textarea id="observaciones" placeholder="Instrucciones para el técnico, plagas reportadas o requerimientos de ingreso..." aria-invalid={Boolean(errors.observaciones)} {...register("observaciones")} />
            </CampoCita>
          </CardContent>
        </Card>

        <SeccionPagoCita
          control={control} register={register} setValue={setValue} errors={errors}
          servicioSeleccionado={servicioSeleccionado} sedeSeleccionada={sedeSeleccionada}
          valorCotizado={valorCotizado} descuentoValor={descuentoValor} cuponCodigo={cuponCodigo}
          estadoPago={estadoPago} valorPagado={valorPagado}
        />
      </div>

      <ResumenCitaCard
        estadoInicial={estadoInicial} filas={filasResumen}
        valorCotizado={valorCotizado} descuentoValor={descuentoValor} cuponCodigo={cuponCodigo}
        metodoPagoAcordado={metodoPagoAcordado} estadoPago={estadoPago} valorPagado={valorPagado}
        isPending={crearOrden.isPending}
      />
    </form>
  );
}
