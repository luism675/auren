import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarConfiguracionInput,
  ConfiguracionEmpresaDto,
  SubirLogoInput,
} from "../contracts";

export function fetchConfiguracion(): Promise<ConfiguracionEmpresaDto> {
  return apiFetch<ConfiguracionEmpresaDto>("/api/configuracion");
}

export function patchActualizarConfiguracion(
  input: ActualizarConfiguracionInput,
): Promise<ConfiguracionEmpresaDto> {
  return apiFetch<ConfiguracionEmpresaDto>("/api/configuracion", {
    method: "PATCH",
    body: input,
  });
}

export function postSubirLogo(input: SubirLogoInput): Promise<ConfiguracionEmpresaDto> {
  return apiFetch<ConfiguracionEmpresaDto>("/api/configuracion/logo", {
    method: "POST",
    body: input,
  });
}
