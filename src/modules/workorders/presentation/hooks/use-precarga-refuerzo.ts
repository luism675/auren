"use client";

import { useEffect, useRef } from "react";
import type { UseFormSetValue } from "react-hook-form";
import type { ServicioDto } from "@/modules/catalog/contracts";
import type { ClienteResumenDto } from "@/modules/customers/contracts";
import type { TecnicoResumenDto } from "@/modules/identity/contracts";
import type { CrearOrdenInput, OrdenListaDto } from "../../contracts";
import { useClienteDetalle, useOrden } from "./use-ordenes";

export interface UsePrecargaRefuerzoParams {
  refuerzoDeId: string | null;
  servicios: ServicioDto[] | undefined;
  tecnicos: TecnicoResumenDto[] | undefined;
  setValue: UseFormSetValue<CrearOrdenInput>;
  setClienteSeleccionado: (cliente: ClienteResumenDto | null) => void;
}

export interface EstadoPrecargaRefuerzo {
  activo: boolean;
  cargando: boolean;
  error: boolean;
  ordenOrigen: OrdenListaDto | null;
}

export function usePrecargaRefuerzo({
  refuerzoDeId,
  servicios,
  tecnicos,
  setValue,
  setClienteSeleccionado,
}: UsePrecargaRefuerzoParams): EstadoPrecargaRefuerzo {
  const ordenId = refuerzoDeId?.trim() || null;
  const ordenQuery = useOrden(ordenId);
  const ordenOrigen = ordenQuery.data ?? null;
  const clienteQuery = useClienteDetalle(ordenOrigen?.cliente.id ?? null);
  const clienteOrigen = clienteQuery.data ?? null;
  const precargadoIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!ordenId) {
      precargadoIdRef.current = null;
      return;
    }
    if (!ordenOrigen || !clienteOrigen || !servicios || !tecnicos) return;
    if (precargadoIdRef.current === ordenOrigen.id) return;

    precargadoIdRef.current = ordenOrigen.id;
    setClienteSeleccionado(clienteOrigen);

    const sedeActiva = clienteOrigen.sedes.some(
      (s) => s.id === ordenOrigen.sede.id && s.activa,
    );
    const servicioActivo = servicios.some(
      (s) => s.id === ordenOrigen.servicio.id && s.activo,
    );
    const tecnicoActivo =
      ordenOrigen.tecnico !== null &&
      tecnicos.some((t) => t.id === ordenOrigen.tecnico?.id);

    setValue("ordenOrigenId", ordenOrigen.id);
    setValue("clienteId", clienteOrigen.id, { shouldValidate: true });
    setValue("sedeId", sedeActiva ? ordenOrigen.sede.id : "", { shouldValidate: sedeActiva });
    setValue("servicioId", servicioActivo ? ordenOrigen.servicio.id : "", {
      shouldValidate: servicioActivo,
    });
    setValue(
      "tecnicoId",
      tecnicoActivo && ordenOrigen.tecnico ? ordenOrigen.tecnico.id : "",
    );
    setValue("valorCotizado", ordenOrigen.valorCotizado);
    setValue("descuentoValor", ordenOrigen.descuentoValor);
    setValue("cuponCodigo", ordenOrigen.cuponCodigo ?? "");
    setValue("observaciones", ordenOrigen.observaciones ?? "");

    setValue("fechaProgramada", "");
    setValue("estadoInicial", "POR_CONFIRMAR");
    setValue("metodoPagoAcordado", null);
    setValue("estadoPago", "PENDIENTE");
    setValue("valorPagado", 0);
  }, [
    ordenId,
    ordenOrigen,
    clienteOrigen,
    servicios,
    tecnicos,
    setValue,
    setClienteSeleccionado,
  ]);

  const hayError = Boolean(ordenId) && (ordenQuery.isError || clienteQuery.isError);
  const esperandoDatos =
    Boolean(ordenId) &&
    !hayError &&
    (!ordenOrigen || !clienteOrigen || !servicios || !tecnicos);

  return {
    activo: Boolean(ordenId),
    cargando: esperandoDatos,
    error: hayError,
    ordenOrigen: !hayError && !esperandoDatos ? ordenOrigen : null,
  };
}
