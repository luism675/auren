"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { toast } from "@/shared/presentation/ui/toast";
import { useArchivarCliente } from "../hooks/use-clientes";
import { getNombreCliente } from "../lib/formato-clientes";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./alert-dialog-cliente";
import { useClientesContext } from "./clientes-provider";
import {
  ActionButton,
  Alert,
  AlertDescription,
  AlertTitle,
  Spinner,
} from "./ui-primitivos-clientes";

export function ModalArchivarCliente() {
  const { state, actions } = useClientesContext();
  const cliente = state.clienteSeleccionado;
  const archivar = useArchivarCliente();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!cliente) return null;

  const nombre = getNombreCliente(cliente);

  async function onConfirmar() {
    if (!cliente) return;
    setErrorMsg(null);
    try {
      await archivar.mutateAsync(cliente.id);
      toast.success(`Cliente "${nombre}" archivado.`);
      actions.cerrarArchivar();
      actions.cerrarDetalle();
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : "No se pudo archivar el cliente. Intenta de nuevo."
      );
    }
  }

  return (
    <AlertDialog
      open={state.archivarAbierto}
      onOpenChange={(open) => {
        if (!open) {
          setErrorMsg(null);
          actions.cerrarArchivar();
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Archivar cliente</AlertDialogTitle>
          <AlertDialogDescription>
            ¿Seguro que deseas archivar a{" "}
            <span className="font-medium text-foreground">{nombre}</span>? Su
            historial de órdenes y certificados se conservará intacto.
          </AlertDialogDescription>
        </AlertDialogHeader>

        {errorMsg ? (
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>No se pudo archivar</AlertTitle>
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        ) : null}

        <AlertDialogFooter>
          <ActionButton
            type="button"
            variant="outline"
            disabled={archivar.isPending}
            onClick={() => {
              setErrorMsg(null);
              actions.cerrarArchivar();
            }}
          >
            Cancelar
          </ActionButton>
          <ActionButton
            type="button"
            variant="destructive"
            disabled={archivar.isPending}
            onClick={() => void onConfirmar()}
          >
            {archivar.isPending ? (
              <>
                <Spinner data-icon="inline-start" />
                <span>Archivando...</span>
              </>
            ) : (
              <span>Archivar cliente</span>
            )}
          </ActionButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
