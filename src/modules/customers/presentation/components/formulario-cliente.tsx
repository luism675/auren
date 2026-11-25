"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormProvider, useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { crearClienteSchema, type CrearClienteInput } from "../../contracts";
import { useClientes, useCrearCliente } from "../hooks/use-clientes";
import { ApiError } from "@/shared/presentation/api-client";
import { normalizarTelefono } from "@/shared/presentation/format";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";
import { CamposSede } from "./campos-sede";
import { SeccionConsentimientoCliente } from "./seccion-consentimiento-cliente";
import { SeccionDatosCliente } from "./seccion-datos-cliente";

const DEFAULT_VALUES: CrearClienteInput = {
  tipo: "PERSONA",
  nombre: "",
  apellido: "",
  razonSocial: "",
  documento: "",
  telefono: "",
  correo: "",
  aceptaContacto: true,
  notas: "",
  sedeInicial: {
    nombre: "Sede principal",
    direccion: "",
    barrio: "",
    municipio: "",
    linkMaps: "",
    tipoLugar: "Casa",
    areaM2: null,
    contactoNombre: "",
    contactoTelefono: "",
    notas: "",
  },
};

export function FormularioCliente() {
  const router = useRouter();
  const crearCliente = useCrearCliente();
  const { data: clientesData } = useClientes({});

  const methods = useForm<CrearClienteInput>({
    resolver: zodResolver(crearClienteSchema),
    mode: "onTouched",
    defaultValues: DEFAULT_VALUES,
  });
  const { handleSubmit, control, setError } = methods;

  const telefonoActual = useWatch({ control, name: "telefono", defaultValue: "" });
  const telefonoDigitos = normalizarTelefono(telefonoActual);
  const telefonoDuplicado =
    telefonoDigitos.length >= 7 &&
    (clientesData?.items ?? []).some((c) => normalizarTelefono(c.telefono) === telefonoDigitos);

  async function onSubmit(values: CrearClienteInput) {
    try {
      await crearCliente.mutateAsync(values);
      toast.success("Cliente creado correctamente");
      router.push("/clientes");
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path) {
            setError(detail.path as FieldPath<CrearClienteInput>, { message: detail.message });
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
        <SeccionDatosCliente telefonoDuplicado={telefonoDuplicado} compacto />

        <Card>
          <CardHeader>
            <CardTitle>Sede principal</CardTitle>
            <CardDescription>
              Dirección y contacto del lugar donde se prestará el servicio.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CamposSede prefijo="sedeInicial" idBase="sede" compacto />
          </CardContent>
        </Card>

        <SeccionConsentimientoCliente compacto />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Link
            href="/clientes"
            className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}
          >
            Cancelar
          </Link>
          <Button type="submit" disabled={crearCliente.isPending} className="w-full sm:w-auto">
            {crearCliente.isPending ? "Guardando..." : "Crear cliente"}
          </Button>
        </div>
      </form>
    </FormProvider>
  );
}
