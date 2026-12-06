"use client";

import dynamic from "next/dynamic";
import { Archive, Pencil } from "lucide-react";
import { AccionEnlacePortal } from "@/modules/portal/ui";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import type { ClienteResumenDto } from "../../contracts";
import { getNombreCliente } from "../lib/formato-clientes";
import { TipoClienteBadge } from "./celdas-cliente";
import { useClientesContext } from "./clientes-provider";
import { ModalArchivarCliente } from "./modal-archivar-cliente";
import { ResumenDetalleCliente } from "./resumen-detalle-cliente";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./sheet-cliente";
import { ActionButton } from "./ui-primitivos-clientes";

const FormularioEditarClienteSplit = dynamic(
  () =>
    import("./formulario-editar-cliente-split").then(
      (mod) => mod.FormularioEditarClienteSplit
    ),
  {
    loading: () => (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    ),
  }
);

function VistaDetalleCliente({ cliente }: { cliente: ClienteResumenDto }) {
  const { actions } = useClientesContext();
  const nombre = getNombreCliente(cliente);

  return (
    <>
      <SheetHeader>
        <div className="flex flex-wrap items-center gap-2">
          <TipoClienteBadge tipo={cliente.tipo} />
          <span className="text-xs text-muted-foreground tabular-nums">
            {cliente.documento ?? "Sin documento"}
          </span>
        </div>
        <SheetTitle dir="auto" className="wrap-anywhere">
          {nombre}
        </SheetTitle>
        <SheetDescription>
          Información de contacto, sedes registradas y autorización Ley 1581.
        </SheetDescription>
      </SheetHeader>

      <SheetBody>
        <ResumenDetalleCliente cliente={cliente} />
      </SheetBody>

      <SheetFooter>
        <div className="flex flex-wrap items-center gap-2">
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => actions.setModoSheet("edit")}
          >
            <Pencil data-icon="inline-start" aria-hidden="true" />
            <span>Editar</span>
          </ActionButton>

          <AccionEnlacePortal
            clienteId={cliente.id}
            clienteNombre={nombre}
            telefono={cliente.telefono}
          />
        </div>

        <ActionButton
          type="button"
          variant="ghost"
          size="sm"
          onClick={actions.abrirArchivar}
          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Archive data-icon="inline-start" aria-hidden="true" />
          <span>Archivar</span>
        </ActionButton>
      </SheetFooter>
    </>
  );
}

function VistaEditarCliente({ cliente }: { cliente: ClienteResumenDto }) {
  const { actions } = useClientesContext();
  const nombre = getNombreCliente(cliente);

  return (
    <>
      <SheetHeader>
        <SheetTitle dir="auto" className="wrap-anywhere">
          Editar cliente: {nombre}
        </SheetTitle>
        <SheetDescription>
          Actualiza los datos principales, sedes y consentimiento del cliente.
        </SheetDescription>
      </SheetHeader>

      <SheetBody>
        <FormularioEditarClienteSplit
          cliente={cliente}
          onCancelar={() => actions.setModoSheet("view")}
          onGuardado={() => actions.setModoSheet("view")}
        />
      </SheetBody>
    </>
  );
}

function VistaDetalleCargando() {
  return (
    <>
      <SheetHeader>
        <div className="flex items-center gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-4 w-28" />
        </div>
        <SheetTitle className="sr-only">Cargando cliente</SheetTitle>
        <SheetDescription className="sr-only">
          Cargando la información del cliente seleccionado.
        </SheetDescription>
        <Skeleton className="mt-1 h-6 w-52" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </SheetHeader>

      <SheetBody>
        <div
          className="flex flex-col gap-5"
          aria-busy="true"
          aria-label="Cargando detalle del cliente"
        >
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-24" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </SheetBody>
    </>
  );
}

export function DetalleClienteSheet() {
  const { state, actions } = useClientesContext();
  const cliente = state.clienteSeleccionado;
  const open = Boolean(cliente) || state.cargandoDetalle;

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) actions.cerrarDetalle();
        }}
      >
        {cliente ? (
          <SheetContent onClose={actions.cerrarDetalle}>
            {state.modoSheet === "edit" ? (
              <VistaEditarCliente cliente={cliente} />
            ) : (
              <VistaDetalleCliente cliente={cliente} />
            )}
          </SheetContent>
        ) : state.cargandoDetalle ? (
          <SheetContent onClose={actions.cerrarDetalle}>
            <VistaDetalleCargando />
          </SheetContent>
        ) : null}
      </Sheet>

      <ModalArchivarCliente />
    </>
  );
}
