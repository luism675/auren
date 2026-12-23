import type { Paginacion } from "@/shared/application/pagination";
import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarFacturaInput,
  CajaListResponse,
  FiltrosCaja,
  MovimientoCajaDto,
  RegistrarPagoInput,
  SubidasFacturaDto,
  SubirFacturaInput,
} from "../contracts";

export function fetchCobros(
  filtros: FiltrosCaja,
  { pagina, porPagina }: Paginacion,
): Promise<CajaListResponse> {
  const params = new URLSearchParams({ pagina: String(pagina), porPagina: String(porPagina) });
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.estadoCaja && filtros.estadoCaja !== "TODOS") {
    params.set("estadoCaja", filtros.estadoCaja);
  }
  if (filtros.metodo && filtros.metodo !== "TODOS") {
    params.set("metodo", filtros.metodo);
  }

  return apiFetch<CajaListResponse>(`/api/cobros?${params.toString()}`);
}

export function fetchCobro(id: string): Promise<MovimientoCajaDto> {
  return apiFetch<MovimientoCajaDto>(`/api/cobros/${id}`);
}

export function postRegistrarPago(
  id: string,
  input: RegistrarPagoInput,
): Promise<MovimientoCajaDto> {
  return apiFetch<MovimientoCajaDto>(`/api/cobros/${id}/pago`, {
    method: "POST",
    body: input,
  });
}

export function patchActualizarFactura(
  id: string,
  input: ActualizarFacturaInput,
): Promise<MovimientoCajaDto> {
  return apiFetch<MovimientoCajaDto>(`/api/cobros/${id}`, {
    method: "PATCH",
    body: input,
  });
}

export interface ImagenFactura {
  archivo: File;
  dataUrl: string;
}

/**
 * Sube las imágenes directo al almacenamiento y luego las asocia al cobro en una sola petición.
 * Así no cuentan para el límite de 4,5 MB por petición de Vercel.
 */
export async function subirFacturas(
  id: string,
  imagenes: ImagenFactura[],
): Promise<MovimientoCajaDto> {
  const { subidas } = await apiFetch<SubidasFacturaDto>(`/api/cobros/${id}/factura-foto/subidas`, {
    method: "POST",
    body: { tipos: imagenes.map(({ archivo }) => archivo.type) },
  });
  if (!subidas) {
    return postSubirFacturaFoto(id, { facturas: imagenes.map(({ dataUrl }) => dataUrl) });
  }

  await Promise.all(
    subidas.map(async ({ url }, i) => {
      const { archivo } = imagenes[i]!;
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": archivo.type },
        body: archivo,
      });
      if (!res.ok) throw new Error(`No se pudo subir ${archivo.name} (${res.status})`);
    }),
  );
  return postSubirFacturaFoto(id, { facturas: subidas.map(({ ruta }) => ruta) });
}

function postSubirFacturaFoto(
  id: string,
  input: SubirFacturaInput,
): Promise<MovimientoCajaDto> {
  return apiFetch<MovimientoCajaDto>(`/api/cobros/${id}/factura-foto`, {
    method: "POST",
    body: input,
  });
}

export function deleteFacturaFoto(
  id: string,
  comprobanteId: string,
): Promise<MovimientoCajaDto> {
  return apiFetch<MovimientoCajaDto>(
    `/api/cobros/${id}/factura-foto?comprobanteId=${encodeURIComponent(comprobanteId)}`,
    { method: "DELETE" },
  );
}
