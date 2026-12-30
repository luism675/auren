"use client";

import { useState } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import { Building2, ChevronDown, ChevronUp, Info, User } from "lucide-react";
import { TIPOS_CLIENTE, type CrearClienteInput } from "../../contracts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { Label } from "@/shared/presentation/ui/label";
import { cn } from "@/shared/presentation/ui/utils";
import { CampoInput } from "./campo-formulario";

export type DatosClienteFormValues = Omit<CrearClienteInput, "sedeInicial">;

/** Tarjeta "Datos del cliente": se usa dentro de un FormProvider. */
export function SeccionDatosCliente({
  telefonoDuplicado,
  compacto = false,
}: {
  telefonoDuplicado: boolean;
  compacto?: boolean;
}) {
  const {
    register,
    control,
    setValue,
    formState: { errors },
  } = useFormContext<DatosClienteFormValues>();
  const [verOpcionales, setVerOpcionales] = useState(false);
  const tipo = useWatch({ control, name: "tipo", defaultValue: "PERSONA" });
  const esEmpresa = tipo === "EMPRESA";
  const tieneErrorOculto = Boolean(errors.documento || errors.correo);
  const mostrarOpcionales = !compacto || verOpcionales || tieneErrorOculto;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Datos del cliente</CardTitle>
        <CardDescription>Información básica de identificación y contacto.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label id="cliente-tipo-label">Tipo de cliente</Label>
          <div
            role="group"
            aria-labelledby="cliente-tipo-label"
            className="inline-flex w-full rounded-xl border border-border bg-surface-subtle p-1 sm:w-auto"
          >
            {TIPOS_CLIENTE.map((opcion) => {
              const activo = tipo === opcion;
              const Icon = opcion === "EMPRESA" ? Building2 : User;
              return (
                <button
                  key={opcion}
                  type="button"
                  aria-pressed={activo}
                  onClick={() =>
                    setValue("tipo", opcion, { shouldValidate: true, shouldDirty: true })
                  }
                  className={cn(
                    "inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium sm:flex-initial",
                    "transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activo
                      ? "bg-segmento text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Icon
                    className={cn("h-4 w-4", activo ? "text-primary" : "text-muted-foreground")}
                  />
                  <span>{opcion === "PERSONA" ? "Persona" : "Empresa"}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CampoInput
            id="cliente-nombre"
            label={esEmpresa ? "Nombre comercial" : "Nombre"}
            placeholder={esEmpresa ? "Ej. Restaurante La Fogata" : "Ej. Camila"}
            error={errors.nombre?.message}
            {...register("nombre")}
          />
          {esEmpresa ? (
            <CampoInput
              key="razonSocial"
              id="cliente-razon-social"
              label="Razón social"
              placeholder="Ej. Inversiones La Fogata S.A.S."
              error={errors.razonSocial?.message}
              {...register("razonSocial")}
            />
          ) : (
            <CampoInput
              key="apellido"
              id="cliente-apellido"
              label="Apellido"
              placeholder="Ej. Salazar Vélez"
              error={errors.apellido?.message}
              {...register("apellido")}
            />
          )}

          <div className="space-y-2 sm:col-span-2">
            <CampoInput
              id="cliente-telefono"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              label="Teléfono o WhatsApp"
              hint="Acepta espacios o guiones; se guardan solo los dígitos."
              placeholder="Ej. 300 514 8899"
              error={errors.telefono?.message}
              {...register("telefono")}
            />
            {telefonoDuplicado ? (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-warning/35 bg-warning-soft/70 px-3 py-2 text-xs text-foreground"
              >
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                <span>
                  Ya existe un cliente registrado con este teléfono. Puedes continuar si se trata de
                  otro registro.
                </span>
              </div>
            ) : null}
          </div>

          {compacto ? (
            <div className="sm:col-span-2">
              <button
                type="button"
                aria-expanded={mostrarOpcionales}
                onClick={() => setVerOpcionales((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg py-1 text-xs font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {mostrarOpcionales ? (
                  <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {mostrarOpcionales
                    ? "Ocultar documento y correo"
                    : "Agregar documento o correo (opcional)"}
                </span>
              </button>
            </div>
          ) : null}

          {mostrarOpcionales ? (
            <>
              <CampoInput
                id="cliente-documento"
                label="Cédula o NIT (opcional)"
                placeholder={esEmpresa ? "Ej. 901458210-3" : "Ej. 1037612480"}
                error={errors.documento?.message}
                {...register("documento")}
              />
              <CampoInput
                id="cliente-correo"
                type="email"
                inputMode="email"
                autoComplete="email"
                label="Correo electrónico (opcional)"
                placeholder="Ej. contacto@empresa.co"
                error={errors.correo?.message}
                {...register("correo")}
              />
            </>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
