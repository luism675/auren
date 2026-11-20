"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useController, useForm, useWatch } from "react-hook-form";
import type { ServicioDto } from "@/modules/catalog/contracts";
import type { ClienteResumenDto, SedeDto } from "@/modules/customers/contracts";
import { SelectorCliente } from "@/modules/customers/ui";
import type { TecnicoResumenDto } from "@/modules/identity/contracts";
import { ApiError } from "@/shared/presentation/api-client";
import { formatCop, formatFechaHora } from "@/shared/presentation/format";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";
import { crearOrdenSchema, type CrearOrdenInput } from "../../contracts";
import { useCrearOrden, useServiciosActivos, useTecnicosActivos } from "../hooks/use-ordenes";
import { BadgeEstadoOrden } from "./badge-estado-orden";

const CAMPOS_ORDEN: ReadonlySet<string> = new Set([
  "clienteId", "sedeId", "servicioId", "tecnicoId", "fechaProgramada", "valorCotizado", "observaciones",
]);
const nombreCliente = (c: ClienteResumenDto) =>
  c.tipo === "PERSONA" ? `${c.nombre} ${c.apellido ?? ""}`.trim() : c.nombre;
const etiquetaSede = (s: SedeDto) =>
  s.nombre ? `${s.nombre} — ${s.direccion}` : `${s.direccion} (${s.municipio})`;
const nombreTecnico = (t: TecnicoResumenDto) => `${t.nombre} ${t.apellido}`.trim();
const resumenFecha = (raw: string) => {
  const limpia = raw.trim();
  return limpia ? formatFechaHora(limpia.length === 16 ? `${limpia}:00-05:00` : limpia) : "Por programar";
};
const parseMonto = (raw: string): number | null => {
  if (raw.trim() === "") return null;
  const parsed = Number(raw);
  return Number.isNaN(parsed) ? null : parsed;
};
function servicioHintTexto(s: ServicioDto | null): string | null {
  if (!s) return null;
  const partes = [
    s.requiereCertificado ? "Requiere certificado sanitario" : null,
    s.frecuenciaRefuerzoDias ? `refuerzo sugerido cada ${s.frecuenciaRefuerzoDias} días` : null,
  ].filter(Boolean);
  if (partes.length === 0) return null;
  const texto = partes.join(" · ");
  return `${texto.charAt(0).toUpperCase()}${texto.slice(1)}.`;
}
function Campo({ id, label, hint, error, action, children }: {
  id: string; label: string; hint?: string | null; error?: string; action?: ReactNode; children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id}>{label}</Label>
        {action}
      </div>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export function FormularioCita() {
  const router = useRouter();
  const crearOrden = useCrearOrden();
  const serviciosQuery = useServiciosActivos();
  const tecnicosQuery = useTecnicosActivos();
  const [clienteSeleccionado, setClienteSeleccionado] = useState<ClienteResumenDto | null>(null);

  const { register, control, handleSubmit, setValue, setError, clearErrors, formState: { errors } } =
    useForm<CrearOrdenInput>({
      resolver: zodResolver(crearOrdenSchema),
      mode: "onTouched",
      defaultValues: {
        clienteId: "", sedeId: "", servicioId: "", tecnicoId: "",
        fechaProgramada: "", valorCotizado: null, observaciones: "",
      },
    });

  const [clienteId, sedeId, servicioId, tecnicoId, fechaProgramada, valorCotizado] = useWatch({
    control,
    name: ["clienteId", "sedeId", "servicioId", "tecnicoId", "fechaProgramada", "valorCotizado"],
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
          if (CAMPOS_ORDEN.has(d.path)) setError(d.path as keyof CrearOrdenInput, { type: "server", message: d.message });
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
    { label: "Servicio", valor: servicioSeleccionado ? servicioSeleccionado.nombre : "Por seleccionar", extra: servicioSeleccionado?.requiereCertificado ? "Incluye certificado" : undefined },
    { label: "Fecha y hora", valor: resumenFecha(fechaProgramada), tabular: true },
    { label: "Técnico", valor: tecnicoSeleccionado ? nombreTecnico(tecnicoSeleccionado) : "Sin asignar" },
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Cliente y sede</CardTitle>
            <CardDescription>Elige el cliente y el punto donde se realizará el servicio.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Campo
              id="clienteId" label="Cliente" error={errors.clienteId?.message}
              action={<Link href="/clientes/nuevo" className="rounded-md text-xs font-medium text-primary transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">Crear nuevo cliente</Link>}
            >
              <SelectorCliente id="clienteId" value={clienteId} onChange={handleClienteChange} error={errors.clienteId?.message} />
            </Campo>

            <Campo id="sedeId" label="Sede del servicio" error={errors.sedeId?.message}>
              <Select id="sedeId" {...sedeCtrl.field} disabled={!clienteSeleccionado || sedesActivas.length === 0} aria-invalid={Boolean(errors.sedeId)}>
                {!clienteSeleccionado ? <option value="">Selecciona primero un cliente</option> : sedesActivas.length === 0 ? <option value="">Este cliente no tiene sedes activas</option> : (
                  <><option value="">Selecciona una sede</option>{sedesActivas.map((s) => <option key={s.id} value={s.id}>{etiquetaSede(s)}</option>)}</>
                )}
              </Select>
              {sedeSeleccionada ? (
                <div className="space-y-0.5 rounded-xl bg-surface-subtle/60 px-3 py-2 text-xs text-muted-foreground">
                  <p className="font-medium text-foreground">{sedeSeleccionada.direccion}{sedeSeleccionada.barrio ? ` · ${sedeSeleccionada.barrio}` : ""} · {sedeSeleccionada.municipio}</p>
                  {sedeSeleccionada.notas ? <p className="leading-relaxed">Notas de acceso: {sedeSeleccionada.notas}</p> : null}
                </div>
              ) : null}
            </Campo>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Servicio y programación</CardTitle>
            <CardDescription>Define el tratamiento, la fecha de visita, el técnico y el valor cotizado.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Campo id="servicioId" label="Servicio" hint={servicioHintTexto(servicioSeleccionado)} error={errors.servicioId?.message}>
              {serviciosQuery.isLoading ? <Skeleton className="h-10 w-full" /> : serviciosQuery.isError ? (
                <div className="flex items-center justify-between gap-3 rounded-xl bg-destructive-soft px-3.5 py-2.5 text-xs text-destructive">
                  <span>No pudimos cargar los servicios disponibles.</span>
                  <Button type="button" variant="outline" size="sm" onClick={() => void serviciosQuery.refetch()}>Reintentar</Button>
                </div>
              ) : (
                <Select
                  id="servicioId" {...servicioCtrl.field} aria-invalid={Boolean(errors.servicioId)}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    servicioCtrl.field.onChange(nextId);
                    setValue("valorCotizado", servicios.find((s) => s.id === nextId)?.precioBase ?? null, { shouldValidate: true });
                  }}
                >
                  <option value="">Selecciona un servicio</option>
                  {servicios.map((s) => <option key={s.id} value={s.id}>{s.nombre}{s.precioBase !== null ? ` (${formatCop(s.precioBase)})` : ""}</option>)}
                </Select>
              )}
            </Campo>

            <div className="grid gap-4 sm:grid-cols-2">
              <Campo id="fechaProgramada" label="Fecha y hora programada" hint="Déjala vacía si aún está por confirmar (quedará en estado Nuevo)." error={errors.fechaProgramada?.message}>
                <Input id="fechaProgramada" type="datetime-local" className="min-w-0" aria-invalid={Boolean(errors.fechaProgramada)} {...register("fechaProgramada")} />
              </Campo>

              <Campo id="tecnicoId" label="Técnico asignado" error={errors.tecnicoId?.message}>
                {tecnicosQuery.isLoading ? <Skeleton className="h-10 w-full" /> : (
                  <Select id="tecnicoId" {...tecnicoCtrl.field} aria-invalid={Boolean(errors.tecnicoId)}>
                    <option value="">Sin asignar por ahora</option>
                    {tecnicos.map((t) => <option key={t.id} value={t.id}>{nombreTecnico(t)}</option>)}
                  </Select>
                )}
                {tecnicosQuery.isError ? (
                  <div className="flex items-center justify-between gap-2 text-xs text-destructive">
                    <span>No pudimos cargar los técnicos.</span>
                    <button type="button" onClick={() => void tecnicosQuery.refetch()} className="font-medium underline">Reintentar</button>
                  </div>
                ) : null}
              </Campo>
            </div>

            <Campo id="valorCotizado" label="Valor cotizado (COP)" hint="Se completa con la tarifa base del servicio; puedes ajustarlo según el caso." error={errors.valorCotizado?.message}>
              <Controller
                name="valorCotizado" control={control}
                render={({ field }) => (
                  <Input
                    id="valorCotizado" type="number" min={0} step={1000} inputMode="numeric" placeholder="Por cotizar" className="tabular-nums"
                    aria-invalid={Boolean(errors.valorCotizado)} name={field.name} ref={field.ref} onBlur={field.onBlur}
                    value={field.value === null || field.value === undefined ? "" : String(field.value)}
                    onChange={(e) => field.onChange(parseMonto(e.target.value))}
                  />
                )}
              />
            </Campo>

            <Campo id="observaciones" label="Observaciones" error={errors.observaciones?.message}>
              <Textarea id="observaciones" placeholder="Instrucciones para el técnico, plagas reportadas o requerimientos de ingreso..." aria-invalid={Boolean(errors.observaciones)} {...register("observaciones")} />
            </Campo>
          </CardContent>
        </Card>
      </div>

      <Card className="min-w-0 lg:sticky lg:top-0">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>Resumen de la cita</CardTitle>
          <BadgeEstadoOrden estado={fechaProgramada.trim() ? "PROGRAMADO" : "NUEVO"} />
        </CardHeader>
        <CardContent className="space-y-5">
          <dl className="space-y-3 text-sm">
            {filasResumen.map((fila) => (
              <div key={fila.label} className="space-y-0.5 border-b border-border pb-2.5">
                <dt className="text-xs text-muted-foreground">{fila.label}</dt>
                <dd className={cn("font-medium text-foreground", fila.tabular && "tabular-nums")}>{fila.valor}</dd>
                {fila.extra ? <dd className="text-xs font-medium text-success">{fila.extra}</dd> : null}
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-3 pt-1">
              <dt className="text-xs text-muted-foreground">Total cotizado</dt>
              <dd className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">{formatCop(valorCotizado)}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2.5 pt-1">
            <Button type="submit" disabled={crearOrden.isPending} className="w-full">{crearOrden.isPending ? "Guardando..." : "Guardar cita"}</Button>
            <Link href="/citas" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>Cancelar</Link>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
