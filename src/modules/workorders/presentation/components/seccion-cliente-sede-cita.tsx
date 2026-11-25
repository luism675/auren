"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import type { FieldErrors, UseControllerReturn } from "react-hook-form";
import type { ClienteResumenDto, SedeDto } from "@/modules/customers/contracts";
import { SelectorCliente } from "@/modules/customers/ui";
import { formatAreaM2 } from "@/shared/presentation/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import type { CrearOrdenInput } from "../../contracts";

const etiquetaSede = (s: SedeDto) =>
  s.nombre ? `${s.nombre} — ${s.direccion}` : `${s.direccion} (${s.municipio})`;

export function CampoCita({
  id,
  label,
  hint,
  error,
  action,
  children,
}: {
  id: string;
  label: string;
  hint?: string | null;
  error?: string;
  action?: ReactNode;
  children: ReactNode;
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

export function SeccionClienteSedeCita({
  clienteId,
  clienteSeleccionado,
  sedesActivas,
  sedeSeleccionada,
  sedeCtrl,
  errors,
  onClienteChange,
}: {
  clienteId: string;
  clienteSeleccionado: ClienteResumenDto | null;
  sedesActivas: SedeDto[];
  sedeSeleccionada: SedeDto | null;
  sedeCtrl: UseControllerReturn<CrearOrdenInput, "sedeId">;
  errors: FieldErrors<CrearOrdenInput>;
  onClienteChange: (cliente: ClienteResumenDto | null) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cliente y sede</CardTitle>
        <CardDescription>Elige el cliente y el punto donde se realizará el servicio.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <CampoCita
          id="clienteId"
          label="Cliente"
          error={errors.clienteId?.message}
          action={
            <Link
              href="/clientes/nuevo"
              className="rounded-md text-xs font-medium text-primary transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Crear nuevo cliente
            </Link>
          }
        >
          <SelectorCliente
            id="clienteId"
            value={clienteId}
            onChange={onClienteChange}
            error={errors.clienteId?.message}
          />
        </CampoCita>

        <CampoCita id="sedeId" label="Sede del servicio" error={errors.sedeId?.message}>
          <Select
            id="sedeId"
            {...sedeCtrl.field}
            disabled={!clienteSeleccionado || sedesActivas.length === 0}
            aria-invalid={Boolean(errors.sedeId)}
          >
            {!clienteSeleccionado ? (
              <option value="">Selecciona primero un cliente</option>
            ) : sedesActivas.length === 0 ? (
              <option value="">Este cliente no tiene sedes activas</option>
            ) : (
              <>
                <option value="">Selecciona una sede</option>
                {sedesActivas.map((s) => (
                  <option key={s.id} value={s.id}>
                    {etiquetaSede(s)}
                  </option>
                ))}
              </>
            )}
          </Select>
          {sedeSeleccionada ? (
            <div className="space-y-0.5 rounded-xl bg-surface-subtle/60 px-3 py-2 text-xs text-muted-foreground">
              <p className="font-medium text-foreground">
                {sedeSeleccionada.direccion}
                {sedeSeleccionada.barrio ? ` · ${sedeSeleccionada.barrio}` : ""} ·{" "}
                {sedeSeleccionada.municipio}
                {sedeSeleccionada.areaM2 !== null ? ` · ${formatAreaM2(sedeSeleccionada.areaM2)}` : ""}
              </p>
              {sedeSeleccionada.notas ? (
                <p className="leading-relaxed">Notas de acceso: {sedeSeleccionada.notas}</p>
              ) : null}
            </div>
          ) : null}
        </CampoCita>
      </CardContent>
    </Card>
  );
}
